"use client";

import Link from "next/link";
import { ArrowRight, CalendarX2, Clock, ShieldCheck } from "lucide-react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <AuthGuard>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-50 text-amber-600">
              <CalendarX2 className="h-8 w-8" />
            </span>
            <h1 className="mt-5 text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Checkout was cancelled
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
              No payment was taken and your appointment is not confirmed yet. Your reserved slot is
              held for a short window and is released automatically if payment is not completed, so
              other patients may book it after the reservation expires.
            </p>

            <div className="mx-auto mt-6 flex max-w-md items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-left text-xs leading-relaxed text-navy-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <div>
                <p className="font-semibold">Want to try again?</p>
                <p className="mt-1">
                  Open your appointments and choose <strong>Pay now</strong> while the reservation
                  is still active, or pick another available slot from the doctor&apos;s profile.
                </p>
              </div>
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Unpaid pending appointments expire and release their slot automatically.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="brand">
                <Link href="/dashboard/patient?tab=appointments">
                  View my appointments <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/doctors">Browse doctors</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthGuard>
  );
}
