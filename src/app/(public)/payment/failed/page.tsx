"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, CreditCard, RefreshCw, ShieldAlert } from "lucide-react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentFailedPage() {
  return (
    <AuthGuard>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle className="h-8 w-8" />
            </span>
            <h1 className="mt-5 text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Payment failed
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
              Your payment was declined or could not be completed, so the appointment was not
              confirmed. You have not been charged for this failed attempt.
            </p>

            <div className="mx-auto mt-6 flex max-w-md items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-xs leading-relaxed text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">What to do next</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>Check your card details, expiry date, and available funds.</li>
                  <li>If your bank declined the charge, try another payment method.</li>
                  <li>If a slot is still reserved, retry payment from your appointments.</li>
                </ul>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="brand">
                <Link href="/dashboard/patient?tab=appointments">
                  <RefreshCw className="h-4 w-4" />
                  Retry from my appointments
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/doctors">
                  <CreditCard className="h-4 w-4" />
                  Choose another doctor <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthGuard>
  );
}
