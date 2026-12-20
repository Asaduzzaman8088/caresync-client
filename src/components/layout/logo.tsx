import Link from "next/link";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5 focus:outline-none", className)}
      aria-label="CareSync home"
    >
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-navy-800 text-white shadow-sm transition-transform group-hover:scale-105">
        <Activity className="h-5 w-5" strokeWidth={2.4} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-mint-400" />
      </span>
      {!compact && (
        <span className="text-xl font-bold tracking-tight text-navy-900">
          Care<span className="text-brand-600">Sync</span>
        </span>
      )}
    </Link>
  );
}
