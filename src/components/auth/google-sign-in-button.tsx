"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: string;
              size?: string;
              shape?: string;
              text?: string;
              width?: number;
            },
          ) => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export function GoogleSignInButton({ onSuccess }: { onSuccess?: () => void }) {
  const { googleLogin } = useAuth();
  const buttonRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;

    const initialize = () => {
      if (cancelled || !window.google || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response.credential) {
            toast.error("Google did not return a sign-in credential.");
            return;
          }
          setBusy(true);
          try {
            await googleLogin(response.credential);
            toast.success("Signed in with Google.");
            onSuccess?.();
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Google sign-in failed.");
          } finally {
            setBusy(false);
          }
        },
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: 320,
      });
    };

    if (window.google?.accounts?.id) {
      initialize();
      return () => {
        cancelled = true;
      };
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener("load", initialize, { once: true });
      return () => {
        cancelled = true;
        existing.removeEventListener("load", initialize);
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initialize;
    script.onerror = () => toast.error("Unable to load Google sign-in.");
    document.head.appendChild(script);
    return () => {
      cancelled = true;
    };
  }, [googleLogin, onSuccess]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="rounded-xl border border-dashed border-navy-200 bg-navy-50/60 p-3 text-center text-xs leading-relaxed text-slate-500">
        Google sign-in appears here when <code className="font-mono">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code>{" "}
        is configured. Email and password sign-in is always available.
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[44px] justify-center">
      <div ref={buttonRef} aria-label="Continue with Google" />
      {busy && (
        <div className="absolute inset-0 grid place-items-center rounded-full bg-white/70 text-xs font-medium text-navy-700">
          Signing in with Google...
        </div>
      )}
    </div>
  );
}
