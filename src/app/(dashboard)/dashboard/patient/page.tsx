"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  CreditCard,
  FileText,
  Heart,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { PatientOverview } from "@/components/dashboard/patient/patient-overview";
import { PatientAppointments } from "@/components/dashboard/patient/patient-appointments";
import { PatientPayments } from "@/components/dashboard/patient/patient-payments";
import { PatientPrescriptions } from "@/components/dashboard/patient/patient-prescriptions";
import { PatientSaved } from "@/components/dashboard/patient/patient-saved";
import { ProfileSettings } from "@/components/shared/profile-settings";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const TABS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "appointments", label: "Appointments", icon: CalendarDays },
  { key: "payments", label: "Payments", icon: CreditCard },
  { key: "prescriptions", label: "Prescriptions", icon: FileText },
  { key: "saved", label: "Saved", icon: Heart },
  { key: "profile", label: "Profile", icon: Settings },
];

function PatientDashboardContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") ?? "overview";
  const activeTab = TABS.some((tab) => tab.key === tabParam) ? tabParam : "overview";

  function setTab(tab: string) {
    router.replace(`${pathname}?tab=${tab}`, { scroll: false });
  }

  return (
    <div className="space-y-6">
      <nav
        aria-label="Patient dashboard sections"
        className="flex gap-1.5 overflow-x-auto rounded-2xl border border-navy-100 bg-white p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTab(tab.key)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-navy-700 hover:bg-navy-50 hover:text-navy-900",
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {activeTab === "overview" && <PatientOverview onTabChange={setTab} />}
      {activeTab === "appointments" && <PatientAppointments />}
      {activeTab === "payments" && <PatientPayments />}
      {activeTab === "prescriptions" && <PatientPrescriptions />}
      {activeTab === "saved" && <PatientSaved />}
      {activeTab === "profile" && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
              Profile settings
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Update your personal information, profile photo, and account password.
            </p>
          </div>
          <ProfileSettings />
        </div>
      )}
    </div>
  );
}

export default function PatientDashboardPage() {
  return (
    <AuthGuard roles={["User"]}>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-44 w-full" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-28 w-full" />
              ))}
            </div>
          </div>
        }
      >
        <PatientDashboardContent />
      </Suspense>
    </AuthGuard>
  );
}
