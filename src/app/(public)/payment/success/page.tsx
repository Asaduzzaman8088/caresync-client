"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  Printer,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import { extractErrorMessage, formatCurrency, formatDate, formatTime } from "@/lib/utils";
import type { AppointmentSessionStatus } from "@/types";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type PageState = "verifying" | "confirmed" | "pending" | "failed" | "error" | "missing";

function classify(data: AppointmentSessionStatus): PageState {
  const { session, appointment, transaction } = data;
  const paid =
    transaction?.paymentStatus === "Paid" ||
    appointment?.paymentStatus === "Paid" ||
    session.paymentStatus === "paid" ||
    (session.status === "complete" && appointment?.status === "Confirmed");

  if (paid) {
    if (
      appointment?.status === "Cancelled" ||
      transaction?.paymentStatus === "Refunded" ||
      (!appointment && session.status === "expired")
    ) {
      return "failed";
    }
    return "confirmed";
  }

  if (
    appointment?.status === "Cancelled" ||
    transaction?.paymentStatus === "Failed" ||
    transaction?.paymentStatus === "Refunded" ||
    session.status === "expired"
  ) {
    return "failed";
  }

  if (session.status === "complete" || appointment) {
    return "pending";
  }

  return "pending";
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState<PageState>(sessionId ? "verifying" : "missing");
  const [data, setData] = useState<AppointmentSessionStatus | null>(null);
  const [error, setError] = useState("");
  const [autoAttempt, setAutoAttempt] = useState(0);

  const checkStatus = useCallback(async () => {
    if (!sessionId) {
      setState("missing");
      return;
    }
    setError("");
    try {
      const response = await apiGet<AppointmentSessionStatus>(
        `/payments/session/${encodeURIComponent(sessionId)}`,
      );
      setData(response);
      setState(classify(response));
    } catch (err) {
      setError(extractErrorMessage(err));
      setState("error");
    }
  }, [sessionId]);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function run() {
      if (!sessionId) return;
      try {
        const response = await apiGet<AppointmentSessionStatus>(
          `/payments/session/${encodeURIComponent(sessionId)}`,
        );
        if (cancelled) return;
        setData(response);
        const nextState = classify(response);
        setState(nextState);
        if (nextState === "pending" && autoAttempt < 4) {
          timer = setTimeout(() => {
            if (!cancelled) setAutoAttempt((attempt) => attempt + 1);
          }, 2500);
        }
      } catch (err) {
        if (cancelled) return;
        setError(extractErrorMessage(err));
        setState("error");
      }
    }

    void run();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, autoAttempt]);

  function manualRefresh() {
    setState("verifying");
    setAutoAttempt((attempt) => attempt + 1);
    void checkStatus();
  }

  if (state === "missing") {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-50 text-amber-600">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-navy-900">Missing payment reference</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          This page needs a Stripe checkout session reference to verify your payment. If you
          completed a payment, open your patient dashboard to view your appointment and payment
          status.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="brand">
            <Link href="/dashboard/patient?tab=appointments">View my appointments</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/doctors">Find a specialist</Link>
          </Button>
        </div>
      </div>
    );
  }

  const appointment = data?.appointment;
  const transaction = data?.transaction;
  const currency = transaction?.currency ?? "usd";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      {(state === "verifying" || (state === "pending" && autoAttempt < 4)) && (
        <Card className="text-center">
          <CardContent className="flex flex-col items-center px-6 py-14">
            <Loader2 className="h-10 w-10 animate-spin text-brand-600" />
            <h1 className="mt-5 text-2xl font-bold text-navy-900">Verifying your payment</h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              We are asking the CareSync server to confirm your Stripe checkout session. Please do
              not close this page.
            </p>
          </CardContent>
        </Card>
      )}

      {state === "confirmed" && (
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-mint-500 to-brand-600 px-6 py-9 text-center text-white dark:from-mint-700 dark:to-brand-800">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white/20 ring-4 ring-white/25">
              <CheckCircle2 className="h-9 w-9" />
            </span>
            <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Payment confirmed</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/85">
              Your appointment is confirmed. A verified Stripe payment was recorded by the CareSync
              server.
            </p>
          </div>
          <CardContent className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <ShieldCheck className="h-4 w-4 text-mint-600" />
                Server-verified receipt
              </span>
              <Badge variant="mint">Confirmed</Badge>
            </div>

            {appointment ? (
              <div className="grid gap-4 rounded-2xl border border-navy-100 bg-navy-50/50 p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Doctor
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-navy-900">
                    <Stethoscope className="h-4 w-4 text-brand-600" />
                    Dr. {appointment.doctor?.fullName ?? "CareSync specialist"}
                  </p>
                  {appointment.doctor?.specialization && (
                    <p className="mt-0.5 text-xs text-slate-500">{appointment.doctor.specialization}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Appointment
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-navy-900">
                    <CalendarClock className="h-4 w-4 text-brand-600" />
                    {formatDate(appointment.appointmentDate)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Consultation mode
                  </p>
                  <p className="mt-1 text-sm font-medium text-navy-900">
                    {appointment.consultationMode}
                  </p>
                  {appointment.clinic && (
                    <p className="mt-1 flex items-start gap-1 text-xs text-slate-500">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {appointment.clinic.name}, {appointment.clinic.address}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Amount paid
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-navy-900">
                    {formatCurrency(transaction?.amount ?? appointment.consultationFee, currency)}
                  </p>
                  {transaction?.paymentMethod && (
                    <p className="mt-0.5 text-xs capitalize text-slate-500">
                      via {transaction.paymentMethod.replace(/_/g, " ")}
                    </p>
                  )}
                </div>
                {transaction && (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Transaction reference
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-slate-600">
                      {transaction.stripePaymentIntentId ?? transaction.stripeSessionId ?? transaction.id}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-mint-200 bg-mint-50 p-4 text-sm text-mint-900">
                Your payment was confirmed. Open your patient dashboard for the latest appointment
                details.
              </div>
            )}

            {transaction?.receiptUrl && (
              <a
                href={transaction.receiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline"
              >
                Open Stripe receipt <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            <div className="flex flex-wrap gap-3 print:hidden">
              <Button asChild variant="brand">
                <Link href="/dashboard/patient?tab=appointments">
                  View my appointments <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/patient?tab=payments">
                  <Receipt className="h-4 w-4" />
                  Payment history
                </Link>
              </Button>
              <Button type="button" variant="ghost" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print receipt
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {state === "pending" && autoAttempt >= 4 && (
        <Card>
          <CardContent className="p-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock className="h-7 w-7" />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-navy-900">Payment not confirmed yet</h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
              Stripe has not reported a successful payment for this checkout session yet. If you
              completed checkout, confirmation can take a little longer — check again in a moment.
              If you abandoned checkout, your slot will be released automatically when the
              reservation expires.
            </p>
            {appointment && (
              <p className="mt-4 text-sm text-slate-700">
                Appointment status: <strong>{appointment.status}</strong> · Payment status:{" "}
                <strong>{appointment.paymentStatus}</strong>
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="brand" onClick={manualRefresh}>
                <RefreshCw className="h-4 w-4" />
                Check status again
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/patient?tab=appointments">Go to my appointments</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {state === "pending" && autoAttempt < 4 && (
        <Card className="mt-5">
          <CardContent className="flex items-center justify-center gap-2 p-5 text-sm text-slate-600">
            <RefreshCw className="h-4 w-4 animate-spin text-brand-600" />
            Waiting for Stripe confirmation... checking automatically.
          </CardContent>
        </Card>
      )}

      {state === "failed" && (
        <Card>
          <CardContent className="p-6 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-red-600">
              <XCircle className="h-8 w-8" />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-navy-900">Payment was not completed</h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
              This checkout session expired, failed, or the appointment was cancelled before
              payment completed. No confirmed appointment was created. If a payment did succeed and
              the appointment was cancelled, an authorized refund is handled automatically.
            </p>
            {appointment && (
              <p className="mt-4 text-sm text-slate-700">
                Reference: <span className="font-mono text-xs">{appointment.id}</span>
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild variant="brand">
                <Link href="/doctors">
                  <CreditCard className="h-4 w-4" />
                  Book another visit
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/patient?tab=appointments">My appointments</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {state === "error" && (
        <Card>
          <CardContent className="p-6 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-8 w-8" />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-navy-900">
              We could not verify this payment
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
              {error ||
                "The payment status could not be loaded. If you were charged, do not retry payment — check your dashboard or contact support."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="brand" onClick={manualRefresh}>
                <RefreshCw className="h-4 w-4" />
                Try again
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/patient?tab=appointments">Go to my appointments</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <AuthGuard>
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
                  Verifying your payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-10 w-48" />
              </CardContent>
            </Card>
          </div>
        }
      >
        <PaymentSuccessContent />
      </Suspense>
    </AuthGuard>
  );
}
