import Link from "next/link";
import { BadgeCheck, CalendarPlus, Languages, MapPin, Stethoscope } from "lucide-react";
import type { Doctor } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/shared/rating-stars";
import { formatCurrency } from "@/lib/utils";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const isDemo = doctor.fullName.endsWith(" (Demo)");
  const displayName = isDemo ? doctor.fullName.slice(0, -7) : doctor.fullName;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-[0_10px_35px_-26px_rgba(7,36,56,0.3)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft">
      <div className="min-h-36 bg-gradient-to-br from-navy-50 via-brand-50/70 to-mint-50 p-5">
        <div className="flex items-start gap-4">
          <Avatar
            name={doctor.fullName}
            image={doctor.user?.image ?? null}
            size="lg"
            className="ring-4 ring-white/70"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="line-clamp-2 break-words text-base font-bold text-navy-900">{displayName}</h3>
              {doctor.isVerified && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" aria-label="Verified doctor" />
              )}
            </div>
            <p className="mt-0.5 line-clamp-2 text-sm font-medium text-brand-700">
              {doctor.specialization}
            </p>
            {doctor.department && (
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <Stethoscope className="h-3 w-3" />
                {doctor.department.name}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {doctor.isVerified && <Badge variant="mint">Verified</Badge>}
              {isDemo && <Badge variant="outline">Demo profile</Badge>}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <RatingStars rating={doctor.rating} showValue={doctor.totalReviews > 0} />
            <span className="text-slate-400">({doctor.totalReviews})</span>
          </span>
          <span className="font-medium text-navy-700">{doctor.experience} yrs experience</span>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
          {doctor.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-brand-600" />
              {doctor.location}
            </span>
          )}
          {doctor.languages.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <Languages className="h-3.5 w-3.5 text-brand-600" />
              {doctor.languages.slice(0, 3).join(", ")}
            </span>
          )}
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
          {doctor.bio || "Verified specialist available for online and in-person consultations."}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-navy-100 pt-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Consultation
            </p>
            <p className="text-lg font-bold text-navy-900">
              {formatCurrency(doctor.consultationFee)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/doctors/${doctor.id}`}>Profile</Link>
            </Button>
            <Button asChild variant="brand" size="sm">
              <Link href={`/doctors/${doctor.id}/book`}>
                <CalendarPlus className="h-4 w-4" />
                Book
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
