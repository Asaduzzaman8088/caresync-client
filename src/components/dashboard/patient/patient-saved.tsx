"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  CalendarPlus,
  Heart,
  Languages,
  Loader2,
  MapPin,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiDelete } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency } from "@/lib/utils";
import type { Doctor } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { RatingStars } from "@/components/shared/rating-stars";

export function PatientSaved() {
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { data, error, isLoading, mutate } = useSWR<{ doctors: Doctor[]; doctorIds: string[] }>(
    "/wishlist",
    fetcher,
  );

  const doctors = data?.doctors ?? [];

  async function handleRemove(doctor: Doctor) {
    setRemovingId(doctor.id);
    try {
      await apiDelete(`/wishlist/${doctor.id}`);
      toast.success(`Removed Dr. ${doctor.fullName} from saved specialists.`);
      await mutate();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            Saved specialists
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Doctors you bookmarked. Compare their fees and book an available consultation slot.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => mutate()}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button asChild variant="brand" size="sm">
            <Link href="/doctors">
              <Heart className="h-4 w-4" />
              Find more doctors
            </Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load saved specialists"
          description={extractErrorMessage(error)}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved specialists yet"
          description="Tap the heart on any doctor profile to save them here for quick access later."
          action={
            <Button asChild variant="brand">
              <Link href="/doctors">Browse doctors</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="flex flex-col">
              <CardContent className="flex flex-1 flex-col p-5">
                <div className="flex items-start gap-3">
                  <Avatar name={doctor.fullName} image={doctor.user?.image ?? null} size="lg" />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-bold text-navy-900">
                      Dr. {doctor.fullName}
                    </h2>
                    <p className="truncate text-sm font-medium text-brand-700">
                      {doctor.specialization}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <RatingStars
                        rating={doctor.rating}
                        showValue={doctor.totalReviews > 0}
                      />
                      <span className="text-xs text-slate-400">
                        ({doctor.totalReviews})
                      </span>
                    </div>
                  </div>
                  <Badge variant="mint">Saved</Badge>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  {doctor.department && <p>{doctor.department.name}</p>}
                  {doctor.location && (
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-600" />
                      {doctor.location}
                    </p>
                  )}
                  {doctor.languages.length > 0 && (
                    <p className="inline-flex items-center gap-1.5">
                      <Languages className="h-3.5 w-3.5 text-brand-600" />
                      {doctor.languages.join(", ")}
                    </p>
                  )}
                </div>

                <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-500">
                  {doctor.bio || "Verified CareSync specialist available for consultation."}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-navy-100 pt-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      Consultation
                    </p>
                    <p className="text-base font-extrabold text-navy-900">
                      {formatCurrency(doctor.consultationFee)}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemove(doctor)}
                      disabled={removingId === doctor.id}
                      className="text-red-600 hover:border-red-200 hover:bg-red-50"
                    >
                      {removingId === doctor.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      Remove
                    </Button>
                    <Button asChild variant="brand" size="sm">
                      <Link href={`/doctors/${doctor.id}/book`}>
                        <CalendarPlus className="h-4 w-4" />
                        Book
                      </Link>
                    </Button>
                  </div>
                </div>
                <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
                  <Link href={`/doctors/${doctor.id}`}>View full profile</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
