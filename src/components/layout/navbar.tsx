"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { cn, roleLabel } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/clinics", label: "Clinics & Departments" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant", highlight: true },
];

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const queueHref =
    user?.role === "Admin"
      ? "/dashboard/admin?tab=doctors"
      : user?.role === "Operator"
        ? "/dashboard/operator?tab=patients"
        : "/dashboard/patient?tab=appointments";
  const queueLabel =
    user?.role === "Admin"
      ? "Doctor Verification"
      : user?.role === "Operator"
        ? "Schedule Queue"
        : "My Appointments";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("You have been signed out.");
      setOpen(false);
      router.push("/");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-navy-700 hover:bg-navy-50 hover:text-navy-900",
              )}
            >
              {link.highlight && <Sparkles className="h-3.5 w-3.5 text-brand-500" />}
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {loading ? (
            <div className="h-10 w-28 animate-pulse rounded-xl bg-navy-100" />
          ) : user ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-xl border border-navy-100 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-navy-50 dark:border-navy-700 dark:bg-navy-900 dark:hover:bg-navy-800"
                >
                  <Avatar name={user.name} image={user.image} size="sm" />
                  <span className="max-w-[120px] truncate text-sm font-semibold text-navy-900 dark:text-navy-50">
                    {user.name}
                  </span>
                  <Badge variant={user.role === "Admin" ? "purple" : user.role === "Operator" ? "brand" : "mint"}>
                    {roleLabel(user.role)}
                  </Badge>
                  <ChevronDown className="h-4 w-4 text-slate-500 dark:text-navy-300" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 min-w-56 rounded-2xl border border-navy-100 bg-white p-1.5 shadow-lg dark:border-navy-700 dark:bg-navy-900"
                >
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/dashboard"
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy-800 outline-none hover:bg-navy-50 dark:text-navy-50 dark:hover:bg-navy-800"
                    >
                      <LayoutDashboard className="h-4 w-4 text-brand-600" />
                      Dashboard
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      href={queueHref}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy-800 outline-none hover:bg-navy-50 dark:text-navy-50 dark:hover:bg-navy-800"
                    >
                      <CalendarDays className="h-4 w-4 text-brand-600" />
                      {queueLabel}
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/profile"
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy-800 outline-none hover:bg-navy-50 dark:text-navy-50 dark:hover:bg-navy-800"
                    >
                      <Settings className="h-4 w-4 text-brand-600" />
                      Profile Settings
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="my-1 h-px bg-navy-100 dark:bg-navy-700" />
                  <DropdownMenu.Item
                    onSelect={() => void handleLogout()}
                    disabled={loggingOut}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 outline-none hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    {loggingOut ? "Signing out..." : "Logout"}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild variant="brand">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200 text-navy-800"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-navy-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium",
                  isActive(link.href)
                    ? "bg-brand-50 text-brand-700"
                    : "text-navy-800 hover:bg-navy-50",
                )}
              >
                {link.highlight && <Sparkles className="h-4 w-4 text-brand-500" />}
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-navy-100 pt-4">
            {loading ? (
              <div className="h-10 w-full animate-pulse rounded-xl bg-navy-100" />
            ) : user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar name={user.name} image={user.image} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">{user.name}</p>
                    <Badge variant={user.role === "Admin" ? "purple" : user.role === "Operator" ? "brand" : "mint"}>
                      {roleLabel(user.role)}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="secondary" onClick={() => setOpen(false)}>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                  <Button asChild variant="outline" onClick={() => setOpen(false)}>
                    <Link href="/profile">Profile</Link>
                  </Button>
                </div>
                <Button
                  variant="danger-outline"
                  className="w-full"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? "Signing out..." : "Logout"}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline" onClick={() => setOpen(false)}>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild variant="brand" onClick={() => setOpen(false)}>
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
