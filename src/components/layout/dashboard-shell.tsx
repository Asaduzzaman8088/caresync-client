"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { cn, roleLabel } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  tab?: string;
}

function navForRole(role: string): NavItem[] {
  if (role === "Admin") {
    return [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Doctors", href: "/dashboard/admin?tab=doctors", icon: LayoutDashboard },
      { label: "Users", href: "/dashboard/admin?tab=users", icon: LayoutDashboard },
      { label: "Departments", href: "/dashboard/admin?tab=departments", icon: LayoutDashboard },
      { label: "Clinics", href: "/dashboard/admin?tab=clinics", icon: LayoutDashboard },
      { label: "Transactions", href: "/dashboard/admin?tab=transactions", icon: LayoutDashboard },
      { label: "Support", href: "/dashboard/admin?tab=support", icon: LayoutDashboard },
    ];
  }
  if (role === "Operator") {
    return [
      { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
      { label: "Schedule", href: "/dashboard/operator?tab=schedule", icon: LayoutDashboard },
      { label: "Patient Queue", href: "/dashboard/operator?tab=patients", icon: LayoutDashboard },
      { label: "Earnings", href: "/dashboard/operator?tab=earnings", icon: LayoutDashboard },
      { label: "Doctor Profile", href: "/dashboard/operator?tab=profile", icon: LayoutDashboard },
    ];
  }
  return [
    { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
    { label: "Appointments", href: "/dashboard/patient?tab=appointments", icon: LayoutDashboard },
    { label: "Payment History", href: "/dashboard/patient?tab=payments", icon: LayoutDashboard },
    { label: "Prescriptions", href: "/dashboard/patient?tab=prescriptions", icon: LayoutDashboard },
    { label: "Saved Specialists", href: "/dashboard/patient?tab=saved", icon: LayoutDashboard },
    { label: "Profile Settings", href: "/dashboard/patient?tab=profile", icon: Settings },
  ];
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (!user) return null;
  const items = navForRole(user.role);
  const dashboardHome =
    user.role === "Admin"
      ? "/dashboard/admin"
      : user.role === "Operator"
        ? "/dashboard/operator"
        : "/dashboard/patient";

  async function handleLogout() {
    await logout();
    toast.success("You have been signed out.");
    router.push("/");
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo />
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-navy-50 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close dashboard menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mx-4 mb-5 rounded-2xl border border-navy-100 bg-navy-50/70 p-3">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} image={user.image} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy-900">{user.name}</p>
            <Badge
              className="mt-1"
              variant={user.role === "Admin" ? "purple" : user.role === "Operator" ? "brand" : "mint"}
            >
              {roleLabel(user.role)}
            </Badge>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4" aria-label="Dashboard navigation">
        {items.map((item) => {
          const isHome = item.href === dashboardHome;
          const active = isHome ? pathname === dashboardHome : false;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-navy-700 hover:bg-navy-50 hover:text-navy-900",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-navy-100 p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-700 hover:bg-navy-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to website
        </Link>
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-700 hover:bg-navy-50"
        >
          <Settings className="h-4 w-4" />
          Account settings
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f9fa] dark:bg-navy-950">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-navy-100 bg-white lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy-950/45"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar overlay"
          />
          <aside className="absolute left-0 top-0 h-full w-72 border-r border-navy-100 bg-white shadow-2xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-navy-100 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200 text-navy-800 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open dashboard menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {roleLabel(user.role)} workspace
              </p>
              <p className="text-sm font-semibold text-navy-900">CareSync Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link href="/doctors">Find a doctor</Link>
            </Button>
            <Avatar name={user.name} image={user.image} size="sm" />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
