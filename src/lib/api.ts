// Next.js forwards API requests so refresh cookies belong to the frontend origin.
export const API_URL = "/api";

const TOKEN_KEY = "caresync_access_token";

export class ApiError extends Error {
  status: number;
  code: string;
  details: unknown;

  constructor(message: string, status: number, code = "REQUEST_FAILED", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be unavailable in private browsing; auth still works in memory.
  }
}

export function clearAccessToken() {
  setAccessToken(null);
}

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: "{}",
          cache: "no-store",
        });
        if (!response.ok) {
          clearAccessToken();
          return null;
        }
        const json = (await response.json()) as {
          data?: { accessToken?: string };
        };
        const token = json.data?.accessToken ?? null;
        if (token) setAccessToken(token);
        return token;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuth?: boolean;
  retry?: boolean;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;
  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: { code?: string; message?: string; details?: unknown };
  } | null;

  if (!response.ok) {
    throw new ApiError(
      json?.error?.message ?? `Request failed with status ${response.status}`,
      response.status,
      json?.error?.code ?? "REQUEST_FAILED",
      json?.error?.details,
    );
  }
  return (json?.data ?? json) as T;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, skipAuth, retry = true, headers: customHeaders, ...init } = options;
  const headers = new Headers(customHeaders);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token && !skipAuth) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  }).catch((error: unknown) => {
    if (error instanceof TypeError && !init.signal?.aborted) {
      throw new ApiError("Could not reach CareSync. Please try again shortly.", 0, "NETWORK_ERROR");
    }
    throw error;
  });

  if (
    response.status === 401 &&
    retry &&
    !skipAuth &&
    (!path.startsWith("/auth/") || path === "/auth/me" || path === "/auth/google/link")
  ) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiFetch<T>(path, { ...options, retry: false });
    }
  }

  return parseResponse<T>(response);
}

export function apiGet<T>(path: string, options?: RequestOptions) {
  return apiFetch<T>(path, { ...options, method: "GET" });
}

export function apiPost<T>(path: string, body?: unknown, options?: RequestOptions) {
  return apiFetch<T>(path, { ...options, method: "POST", body });
}

export function apiPatch<T>(path: string, body?: unknown, options?: RequestOptions) {
  return apiFetch<T>(path, { ...options, method: "PATCH", body });
}

export function apiDelete<T>(path: string, body?: unknown, options?: RequestOptions) {
  return apiFetch<T>(path, { ...options, method: "DELETE", body });
}

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}
