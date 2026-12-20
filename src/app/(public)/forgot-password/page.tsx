"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, KeyRound, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { apiPost } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/field";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ message: string; resetToken?: string } | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const data = await apiPost<{ message: string; resetToken?: string }>(
        "/auth/forgot-password",
        { email: email.trim() },
        { skipAuth: true, retry: false },
      );
      setResult(data);
      toast.success("Password reset request submitted.");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <Card>
        <CardHeader>
          <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <KeyRound className="h-5 w-5" />
          </span>
          <CardTitle>Reset your password</CardTitle>
          <CardDescription>
            Enter your account email and we will create a password reset request.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="forgot-email">Email address</Label>
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <Button type="submit" variant="brand" className="w-full" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              {submitting ? "Submitting..." : "Send reset request"}
            </Button>
          </form>

          {result && (
            <div className="rounded-2xl border border-mint-200 bg-mint-50 p-4 text-sm text-mint-900">
              <p>{result.message}</p>
              {result.resetToken && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs leading-relaxed text-mint-800">
                    Development mode returned a reset token directly (in production this would be
                    delivered through an email provider):
                  </p>
                  <Link
                    href={`/reset-password?token=${encodeURIComponent(result.resetToken)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                  >
                    Continue to reset password
                  </Link>
                </div>
              )}
            </div>
          )}

          <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
