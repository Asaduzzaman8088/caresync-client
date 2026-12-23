"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BadgeCheck, Eye, EyeOff, Loader2, Stethoscope, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { extractErrorMessage, dashboardPath } from "@/lib/utils";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, Input, Label } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type AccountKind = "User" | "Operator";

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole: AccountKind = searchParams.get("role") === "operator" ? "Operator" : "User";
  const [role, setRole] = useState<AccountKind>(initialRole);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("Enter your full name (at least 2 characters).");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password)) {
      setError("Password must include at least one uppercase and one lowercase letter.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
        phone: form.phone.trim() || undefined,
        image: form.image.trim() || undefined,
      });
      toast.success(
        role === "Operator"
          ? "Account created. Complete your doctor profile for admin verification."
          : "Welcome to CareSync. Your patient account is ready.",
      );
      router.replace(dashboardPath(user.role));
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:px-8 lg:py-16">
      <div className="order-2 lg:order-1">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          <UserPlus className="h-3.5 w-3.5" />
          Create your CareSync account
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
          Join as a patient or a doctor
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          One account gives you a role-specific dashboard. Patients can book and manage care;
          doctors can build a verified profile, publish availability, and run consultations.
        </p>

        <div className="mt-8 space-y-4">
          <div className="rounded-2xl border border-navy-100 bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-50 text-mint-700">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-navy-900">Patient account</h2>
                <p className="text-xs text-slate-500">Book consultations, pay securely, view prescriptions.</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-navy-100 bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Stethoscope className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-navy-900">Doctor / Operator account</h2>
                <p className="text-xs text-slate-500">Create a profile, submit credentials, await admin approval.</p>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
            Doctor accounts remain unverified and hidden from public search until an administrator
            reviews the submitted license details and approves the profile.
          </div>
        </div>

        <p className="mt-8 text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in instead
          </Link>
        </p>
      </div>

      <Card className="order-1 h-fit lg:order-2">
        <CardHeader>
          <CardTitle>Create an account</CardTitle>
          <CardDescription>Choose the account type that fits how you will use CareSync.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-navy-50 p-1.5" role="tablist" aria-label="Account type">
            {(
              [
                { value: "User", label: "Patient", icon: Users },
                { value: "Operator", label: "Doctor / Operator", icon: Stethoscope },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const active = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRole(option.value)}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all",
                    active ? "bg-white text-navy-900 shadow-sm" : "text-slate-600 hover:text-navy-900",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {option.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="register-name">Full name</Label>
              <Input
                id="register-name"
                autoComplete="name"
                placeholder="e.g. Jordan Lee"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                minLength={2}
                maxLength={100}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="register-email">Email address</Label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-phone">Phone number (optional)</Label>
                <Input
                  id="register-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 555 000 1234"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  maxLength={30}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <div className="relative">
                  <Input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Min 6 chars, 1 upper & 1 lower"
                    className="pr-12 [&::-ms-reveal]:hidden"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-controls="register-password"
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-slate-600 hover:text-brand-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500"
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-confirm">Confirm password</Label>
                <div className="relative">
                  <Input
                    id="register-confirm"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    className="pr-12 [&::-ms-reveal]:hidden"
                    value={form.confirmPassword}
                    onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                    aria-controls="register-confirm"
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-slate-600 hover:text-brand-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500"
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                  >
                    {showConfirmPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                </div>
                <FieldError>
                  {form.confirmPassword && form.password !== form.confirmPassword
                    ? "Passwords do not match."
                    : ""}
                </FieldError>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-image">Profile image URL (optional)</Label>
              <Input
                id="register-image"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={form.image}
                onChange={(event) => setForm({ ...form, image: event.target.value })}
                maxLength={500}
              />
            </div>
            <FieldError>{error}</FieldError>
            <Button type="submit" variant="brand" className="w-full" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {submitting ? "Creating account..." : `Create ${role === "Operator" ? "doctor" : "patient"} account`}
            </Button>
          </form>

          {role === "User" && (
            <>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-navy-100" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wider text-slate-400">
                  <span className="bg-white px-2">or continue with</span>
                </div>
              </div>
              <GoogleSignInButton onSuccess={(user) => router.replace(dashboardPath(user.role))} />
            </>
          )}
          <p className="text-center text-xs leading-relaxed text-slate-500">
            By creating an account you agree to use CareSync responsibly. CareSync does not
            provide emergency care or definitive diagnoses.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <RegisterForm />
    </Suspense>
  );
}
