"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { apiPost } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { User } from "@/types";

interface GoogleResponse {
  credential?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: GoogleResponse) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: { theme: "outline"; size: "medium"; shape: "pill"; text: "continue_with"; width: number },
          ) => void;
        };
      };
    };
  }
}

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();
let googleInitialized = false;
let receiveGoogleCredential: ((response: GoogleResponse) => void) | undefined;

type GoogleButtonProps = { mode: "link" } | { mode?: "login"; onSuccess: (user: User) => void };

export function GoogleSignInButton(props: GoogleButtonProps) {
  const { googleLogin, setUser } = useAuth();
  const buttonRef = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!googleClientId) return;

    const receive = async ({ credential }: GoogleResponse) => {
      if (pending.current) return;
      if (!credential) {
        setError("Google did not return a sign-in credential. Please try again.");
        return;
      }

      pending.current = true;
      setBusy(true);
      setError("");
      try {
        if (props.mode === "link") {
          const { user } = await apiPost<{ user: User }>("/auth/google/link", { credential });
          setUser(user);
          toast.success("Google account connected.");
        } else {
          const user = await googleLogin(credential);
          toast.success("Signed in with Google.");
          props.onSuccess(user);
        }
      } catch (error) {
        setError(extractErrorMessage(error));
      } finally {
        pending.current = false;
        setBusy(false);
      }
    };

    receiveGoogleCredential = receive;
    return () => {
      if (receiveGoogleCredential === receive) receiveGoogleCredential = undefined;
    };
  }, [googleLogin, props, setUser]);

  function renderButton() {
    const identity = window.google?.accounts?.id;
    const container = buttonRef.current;
    if (!identity || !container || !googleClientId) {
      setError("Google sign-in could not load. Please try again later.");
      return;
    }

    if (!googleInitialized) {
      identity.initialize({
        client_id: googleClientId,
        callback: (response) => receiveGoogleCredential?.(response),
      });
      googleInitialized = true;
    }
    container.replaceChildren();
    identity.renderButton(container, {
      theme: "outline",
      size: "medium",
      shape: "pill",
      text: "continue_with",
      width: Math.min(320, container.clientWidth),
    });
  }

  if (!googleClientId) {
    return <p className="text-center text-sm text-slate-600">Google sign-in is unavailable.</p>;
  }

  return (
    <div className="space-y-2">
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={renderButton}
        onError={() => setError("Google sign-in could not load. Please try again later.")}
      />
      <div className="relative flex min-h-11 items-center justify-center" aria-busy={busy}>
        <div ref={buttonRef} className="w-full max-w-80" inert={busy} />
        {busy && (
          <div role="status" className="absolute inset-0 grid place-items-center rounded-full bg-white/90 text-xs font-medium text-navy-700">
            {props.mode === "link" ? "Connecting Google account…" : "Signing in with Google…"}
          </div>
        )}
      </div>
      {error && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
