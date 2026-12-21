"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, HeartPulse, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api";
import { extractErrorMessage, dashboardPath } from "@/lib/utils";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/field";

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function redirectAfter(userRole: string) {
    const safeNext =
      nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null;
    router.replace(safeNext ?? dashboardPath(userRole));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password) {
      setError("Enter your email address and password.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      toast.success(`Welcome back, ${user.name}.`);
      redirectAfter(user.role);
    } catch (err) {
      const serviceUnavailable = err instanceof ApiError && (err.code === "NETWORK_ERROR" || err.status >= 500);
      setError(serviceUnavailable ? "CareSync sign-in is unavailable. Please try again shortly." : extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_0.95fr]">
      <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <BadgeRow />
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900">
            Welcome back to CareSync
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Sign in to manage appointments, payments, prescriptions, and your care profile.
          </p>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base">Sign in with email</CardTitle>
              <CardDescription>Use the email and password for your CareSync account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email address</Label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-brand-700 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="pr-12 [&::-ms-reveal]:hidden"
                      value={form.password}
                      onChange={(event) => setForm({ ...form, password: event.target.value })}
                      required
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-controls="login-password"
                      className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-slate-600 hover:text-brand-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500"
                      onClick={() => setShowPassword((visible) => !visible)}
                    >
                      {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                    </button>
                  </div>
                </div>
                {error && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}
                <Button type="submit" variant="brand" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LockKeyhole className="h-4 w-4" />
                  )}
                  {submitting ? "Signing in..." : "Sign in"}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-navy-100" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wider text-slate-400">
                  <span className="bg-white px-2">or continue with</span>
                </div>
              </div>
              <GoogleSignInButton
                onSuccess={() => {
                  router.replace(nextParam?.startsWith("/") ? nextParam : "/dashboard");
                }}
              />

              <p className="text-center text-sm text-slate-600">
                New to CareSync?{" "}
                <Link href="/register" className="font-semibold text-brand-700 hover:underline">
                  Create an account
                </Link>
              </p>
            </CardContent>
          </Card>

          <div className="mt-5 rounded-2xl border border-dashed border-navy-200 bg-white/70 p-4 text-xs leading-relaxed text-slate-500">
            <p className="font-semibold text-navy-800">Seeded demo accounts (development only)</p>
            <p className="mt-1">
              Patient: <code className="font-mono">patient@caresync.test</code> · Doctor:{" "}
              <code className="font-mono">doctor1@caresync.test</code>
            </p>
            <p>
              Password for demo accounts: <code className="font-mono">Demo@12345</code>. Admin is
              created with the server&apos;s <code className="font-mono">create-admin</code> script.
            </p>
          </div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800 p-10 text-white lg:flex lg:flex-col lg:justify-center">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-400/25 blur-3xl" aria-hidden />
        <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-mint-400/20 blur-3xl" aria-hidden />
        <div className="relative max-w-md">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10">
            <HeartPulse className="h-6 w-6 text-mint-300" />
          </span>
          <h2 className="mt-6 text-3xl font-bold leading-tight">
            Your care records, appointments, and prescriptions in one synced workspace.
          </h2>
          <ul className="mt-8 space-y-4 text-sm text-white/80">
            {[
              "Verified specialist profiles reviewed by administrators",
              "Real-time slot reservation with double-booking protection",
              "Stripe-secured checkout with webhook-confirmed payments",
              "Digital prescriptions and downloadable payment receipts",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-300" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-white/70">
            <ShieldCheck className="h-5 w-5 shrink-0 text-mint-300" />
            Access tokens are short-lived, refresh tokens stay in secure httpOnly cookies, and
            role checks are enforced on the server.
          </div>
          <Link
            href="/how-it-works"
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-mint-200 hover:text-white"
          >
            Learn how CareSync works <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function BadgeRow() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
      <ShieldCheck className="h-3.5 w-3.5" />
      Secure patient &amp; doctor sign in
    </span>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LoginForm />
    </Suspense>
  );
}
