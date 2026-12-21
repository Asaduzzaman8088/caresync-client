"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Receipt,
  Stethoscope,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { AdminOverview } from "@/components/dashboard/admin/admin-overview";
import { AdminDoctors } from "@/components/dashboard/admin/admin-doctors";
import { AdminUsers } from "@/components/dashboard/admin/admin-users";
import { AdminDepartments } from "@/components/dashboard/admin/admin-departments";
import { AdminClinics } from "@/components/dashboard/admin/admin-clinics";
import { AdminTransactions } from "@/components/dashboard/admin/admin-transactions";
import { AdminSupport } from "@/components/dashboard/admin/admin-support";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const TABS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "doctors", label: "Doctors", icon: Stethoscope },
  { key: "users", label: "Users", icon: Users },
  { key: "departments", label: "Departments", icon: Building2 },
  { key: "clinics", label: "Clinics", icon: MapPin },
  { key: "transactions", label: "Transactions", icon: Receipt },
  { key: "support", label: "Support", icon: MessageSquare },
];

function AdminDashboardContent() {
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
        aria-label="Admin dashboard sections"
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

      {activeTab === "overview" && <AdminOverview onTabChange={setTab} />}
      {activeTab === "doctors" && <AdminDoctors />}
      {activeTab === "users" && <AdminUsers />}
      {activeTab === "departments" && <AdminDepartments />}
      {activeTab === "clinics" && <AdminClinics />}
      {activeTab === "transactions" && <AdminTransactions />}
      {activeTab === "support" && <AdminSupport />}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AuthGuard roles={["Admin"]}>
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
        <AdminDashboardContent />
      </Suspense>
    </AuthGuard>
  );
}
