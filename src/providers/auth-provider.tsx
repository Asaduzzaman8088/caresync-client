"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { mutate } from "swr";
import {
  apiFetch,
  apiPost,
  clearAccessToken,
  getAccessToken,
  refreshAccessToken,
  setAccessToken,
} from "@/lib/api";
import type { Doctor, User } from "@/types";

interface AuthPayload {
  user: User;
  accessToken: string;
}

interface MePayload {
  user: User;
  doctor: Doctor | null;
}

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: "User" | "Operator";
  phone?: string;
  image?: string;
}

interface AuthContextValue {
  user: User | null;
  doctor: Doctor | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  googleLogin: (credential: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  setUser: (user: User) => void;
  setDoctor: (doctor: Doctor | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const me = await apiFetch<MePayload>("/auth/me");
    setUserState(me.user);
    setDoctor(me.doctor ?? null);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        let token = getAccessToken();
        if (!token) token = await refreshAccessToken();
        if (!token) return;
        const me = await apiFetch<MePayload>("/auth/me");
        if (!active) return;
        setUserState(me.user);
        setDoctor(me.doctor ?? null);
      } catch {
        clearAccessToken();
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const applyAuth = useCallback(async (payload: AuthPayload) => {
    setAccessToken(payload.accessToken);
    const me = await apiFetch<MePayload>("/auth/me");
    setUserState(me.user);
    setDoctor(me.doctor ?? null);
    await mutate(() => true, undefined, { revalidate: true });
    return me.user;
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const payload = await apiPost<AuthPayload>("/auth/login", input, {
        skipAuth: true,
        retry: false,
      });
      return applyAuth(payload);
    },
    [applyAuth],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const payload = await apiPost<AuthPayload>("/auth/register", input, {
        skipAuth: true,
        retry: false,
      });
      return applyAuth(payload);
    },
    [applyAuth],
  );

  const googleLogin = useCallback(
    async (credential: string) => {
      const payload = await apiPost<AuthPayload>(
        "/auth/google",
        { credential },
        { skipAuth: true, retry: false },
      );
      return applyAuth(payload);
    },
    [applyAuth],
  );

  const logout = useCallback(async () => {
    try {
      await apiPost("/auth/logout", {}, { skipAuth: true, retry: false });
    } catch {
      // Clear local session even if the server request fails.
    }
    clearAccessToken();
    setUserState(null);
    setDoctor(null);
    await mutate(() => true, undefined, { revalidate: false });
  }, []);

  const refreshMe = useCallback(async () => {
    await fetchMe();
  }, [fetchMe]);

  const setUser = useCallback((nextUser: User) => {
    setUserState(nextUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      doctor,
      loading,
      login,
      register,
      googleLogin,
      logout,
      refreshMe,
      setUser,
      setDoctor,
    }),
    [user, doctor, loading, login, register, googleLogin, logout, refreshMe, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
