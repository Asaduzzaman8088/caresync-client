"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

export default function DashboardRedirectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=%2Fdashboard");
      return;
    }
    if (user.role === "Admin") router.replace("/dashboard/admin");
    else if (user.role === "Operator") router.replace("/dashboard/operator");
    else router.replace("/dashboard/patient");
  }, [loading, user, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm font-medium text-navy-700">
      <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
      Opening your dashboard...
    </div>
  );
}
