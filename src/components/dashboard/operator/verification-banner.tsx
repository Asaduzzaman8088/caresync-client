"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  CircleUserRound,
  Clock,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface BannerDoctor {
  verificationStatus: "Pending" | "Approved" | "Rejected";
  rejectionReason?: string | null;
  isActive?: boolean;
}

export function OperatorVerificationBanner({
  doctor,
  loading,
}: {
  doctor: BannerDoctor | null;
  loading?: boolean;
}) {
  if (loading) {
    return <Skeleton className="h-24 w-full" />;
  }

  if (!doctor) {
    return (
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-brand-700">
            <UserPlus className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-navy-900">Create your doctor profile</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              Your operator account is active, but you are not listed in the public directory yet.
              Complete your specialization, license details, consultation fee, and clinics, then
              wait for administrator verification.
            </p>
          </div>
        </div>
        <Button asChild variant="brand" className="shrink-0">
          <Link href="/dashboard/operator?tab=profile">
            <CircleUserRound className="h-4 w-4" />
            Complete profile
          </Link>
        </Button>
      </div>
    );
  }

  if (doctor.verificationStatus === "Pending") {
    return (
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-amber-600">
            <Clock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-amber-950">
              Your profile is awaiting admin verification
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-amber-900/80">
              You can prepare your availability and manage appointments, but your profile will not
              appear in public search until an administrator approves your submitted license
              details.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" className="shrink-0 border-amber-300 bg-white">
          <Link href="/dashboard/operator?tab=profile">Review profile</Link>
        </Button>
      </div>
    );
  }

  if (doctor.verificationStatus === "Rejected") {
    return (
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-red-600">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-red-900">Verification was not approved</h2>
            <p className="mt-1 text-sm text-red-800">
              <strong>Reviewer note:</strong>{" "}
              {doctor.rejectionReason || "No reason was provided. Please review your submitted details."}
            </p>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-red-700/80">
              Update your license number or license document URL in your doctor profile to submit
              the application for another review.
            </p>
          </div>
        </div>
        <Button asChild variant="brand" className="shrink-0">
          <Link href="/dashboard/operator?tab=profile">Update profile</Link>
        </Button>
      </div>
    );
  }

  if (doctor.isActive === false) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <h2 className="text-base font-bold text-amber-950">Your doctor profile is inactive</h2>
          <p className="mt-1 text-sm leading-relaxed text-amber-900/80">
            Your profile is currently hidden from the public directory. An administrator can
            reactivate it, or you can toggle your active status from the doctor profile tab.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint-200 bg-mint-50 p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-mint-700">
          <BadgeCheck className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-mint-900">Verified & visible in the directory</h2>
          <p className="text-xs text-mint-800/80">
            Patients can find your profile and book your available consultation slots.
          </p>
        </div>
      </div>
    </div>
  );
}
