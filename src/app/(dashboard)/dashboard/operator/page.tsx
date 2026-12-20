"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  DollarSign,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { OperatorOverview } from "@/components/dashboard/operator/operator-overview";
import { OperatorSchedule } from "@/components/dashboard/operator/operator-schedule";
import { OperatorPatients } from "@/components/dashboard/operator/operator-patients";
import { OperatorEarnings } from "@/components/dashboard/operator/operator-earnings";
import { OperatorProfile } from "@/components/dashboard/operator/operator-profile";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const TABS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "schedule", label: "Schedule", icon: CalendarDays },
  { key: "patients", label: "Patient Queue", icon: Users },
  { key: "earnings", label: "Earnings", icon: DollarSign },
  { key: "profile", label: "Doctor Profile", icon: Settings },
];

function OperatorDashboardContent() {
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
        aria-label="Doctor dashboard sections"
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

      {activeTab === "overview" && <OperatorOverview onTabChange={setTab} />}
      {activeTab === "schedule" && <OperatorSchedule />}
      {activeTab === "patients" && <OperatorPatients />}
      {activeTab === "earnings" && <OperatorEarnings />}
      {activeTab === "profile" && <OperatorProfile />}
    </div>
  );
}

export default function OperatorDashboardPage() {
  return (
    <AuthGuard roles={["Operator"]}>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-44 w-full" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-28 w-full" />
              ))}
            </div>
          </div>
        }
      >
        <OperatorDashboardContent />
      </Suspense>
    </AuthGuard>
  );
}
