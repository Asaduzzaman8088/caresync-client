import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500", className)}
      aria-label="CareSync home"
    >
      <span className="relative h-9 w-12 shrink-0 overflow-hidden">
        <Image
          src="/Blue%20Teal%20CS%20Medical%20Monogram.png"
          width={64}
          height={64}
          alt=""
          className="absolute left-1/2 top-1/2 size-16 max-w-none -translate-x-1/2 -translate-y-1/2 transition-transform group-hover:scale-105"
        />
      </span>
      {!compact && (
        <span className="text-xl font-bold tracking-tight text-navy-900">
          Care<span className="text-brand-600">Sync</span>
        </span>
      )}
    </Link>
  );
}
