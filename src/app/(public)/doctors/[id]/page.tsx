"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarPlus,
  Clock,
  GraduationCap,
  Heart,
  Languages,
  Loader2,
  MapPin,
  MessageSquareQuote,
  RefreshCw,
  Star,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiPost } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { Doctor, ReviewListResult, SlotListResult } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { RatingStars } from "@/components/shared/rating-stars";

export default function DoctorDetailPage() {
  const params = useParams<{ id: string }>();
  const doctorId = params.id;
  const router = useRouter();
  const { user } = useAuth();

  const { data, error, isLoading, mutate } = useSWR<{ doctor: Doctor }>(
    doctorId ? `/doctors/${doctorId}` : null,
    fetcher,
  );
  const { data: slotData, isLoading: slotsLoading, mutate: mutateSlots } = useSWR<SlotListResult>(
    doctorId ? `/slots?doctorId=${doctorId}&status=Available&pageSize=100` : null,
    fetcher,
  );
  const { data: reviewData } = useSWR<ReviewListResult>(
    doctorId ? `/reviews/doctor/${doctorId}?pageSize=6` : null,
    fetcher,
  );
  const { data: wishlistData, mutate: mutateWishlist } = useSWR<{
    doctorIds: string[];
  }>(user?.role === "User" ? "/wishlist" : null, fetcher);

  const [wishlistBusy, setWishlistBusy] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-32" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
        <Skeleton className="mt-6 h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !data?.doctor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Stethoscope}
          title="Doctor profile not found"
          description={
            error instanceof Error
              ? error.message
              : "This specialist may be unavailable or awaiting verification."
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild variant="brand">
                <Link href="/doctors">Browse specialists</Link>
              </Button>
              <Button variant="outline" onClick={() => mutate()}>
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const doctor = data.doctor;
  const slots = slotData?.slots ?? [];
  const reviews = reviewData?.reviews ?? [];
  const isSaved = Boolean(wishlistData?.doctorIds.includes(doctor.id));

  const slotsByDate = slots.reduce<Record<string, typeof slots>>((groups, slot) => {
    if (!groups[slot.date]) groups[slot.date] = [];
    groups[slot.date].push(slot);
    return groups;
  }, {});
  const dates = Object.keys(slotsByDate).sort();

  async function toggleWishlist() {
    if (user?.role !== "User") return;
    setWishlistBusy(true);
    try {
      if (isSaved) {
        await apiDelete(`/wishlist/${doctor.id}`);
        toast.success("Removed from saved specialists.");
      } else {
        await apiPost(`/wishlist/${doctor.id}`, {});
        toast.success("Saved to your specialists.");
      }
      await mutateWishlist();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setWishlistBusy(false);
    }
  }

  function handleBook(slotId?: string) {
    if (!user) {
      const next = `/doctors/${doctor.id}/book${slotId ? `?slotId=${slotId}` : ""}`;
      router.push(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    if (user.role !== "User") {
      toast.info("Only patient accounts can book appointments.");
      return;
    }
    router.push(`/doctors/${doctor.id}/book${slotId ? `?slotId=${slotId}` : ""}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to specialists
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-navy-900 via-brand-800 to-brand-500" />
          <CardContent className="-mt-12 p-6 pt-0 sm:p-8 sm:pt-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <Avatar
                  name={doctor.fullName}
                  image={doctor.user?.image ?? null}
                  size="xl"
                  className="ring-4 ring-white"
                />
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                      {doctor.fullName}
                    </h1>
                    {doctor.isVerified && (
                      <Badge variant="mint" className="gap-1">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-brand-700">
                    {doctor.specialization}
                    {doctor.department ? ` · ${doctor.department.name}` : ""}
                  </p>
                </div>
              </div>
              {user?.role === "User" && (
                <Button
                  type="button"
                  variant={isSaved ? "mint" : "outline"}
                  onClick={toggleWishlist}
                  disabled={wishlistBusy}
                >
                  {wishlistBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Heart className={isSaved ? "h-4 w-4 fill-current" : "h-4 w-4"} />
                  )}
                  {isSaved ? "Saved specialist" : "Save specialist"}
                </Button>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <RatingStars rating={doctor.rating} showValue={doctor.totalReviews > 0} />
                <span className="text-xs text-slate-500">
                  {doctor.totalReviews > 0
                    ? `${doctor.totalReviews} patient review${doctor.totalReviews === 1 ? "" : "s"}`
                    : "No reviews yet"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-brand-600" />
                {doctor.experience} years experience
              </span>
              {doctor.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-brand-600" />
                  {doctor.location}
                </span>
              )}
            </div>

            <p className="mt-6 text-sm leading-relaxed text-slate-600">
              {doctor.bio ||
                "This verified specialist has not added a detailed biography yet. You can review their qualifications, experience, and available consultation slots below."}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-navy-100 bg-navy-50/40 p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Qualifications
                </h2>
                {doctor.qualifications.length > 0 ? (
                  <ul className="mt-2 space-y-1.5 text-sm text-navy-800">
                    {doctor.qualifications.map((qualification) => (
                      <li key={qualification} className="flex items-start gap-2">
                        <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" />
                        {qualification}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">Not provided</p>
                )}
              </div>
              <div className="rounded-2xl border border-navy-100 bg-navy-50/40 p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Languages
                </h2>
                {doctor.languages.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {doctor.languages.map((language) => (
                      <Badge key={language} variant="outline" className="bg-white">
                        <Languages className="h-3 w-3" />
                        {language}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">Not provided</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardContent className="space-y-4 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Consultation fee
                </p>
                <p className="mt-1 text-3xl font-extrabold text-navy-900">
                  {formatCurrency(doctor.consultationFee)}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-mint-50 p-3">
                  <Clock className="h-4 w-4 text-mint-700" />
                  <p className="mt-2 font-semibold text-mint-900">Online &amp; In-Person</p>
                  <p className="mt-0.5 text-mint-800/80">Mode shown per slot</p>
                </div>
                <div className="rounded-xl bg-brand-50 p-3">
                  <BadgeCheck className="h-4 w-4 text-brand-700" />
                  <p className="mt-2 font-semibold text-brand-900">Admin verified</p>
                  <p className="mt-0.5 text-brand-800/80">Credentials reviewed</p>
                </div>
              </div>
              <Button type="button" variant="brand" size="lg" className="w-full" onClick={() => handleBook()}>
                <CalendarPlus className="h-5 w-5" />
                Book an appointment
              </Button>
              <p className="text-center text-xs text-slate-500">
                You will choose an available slot and describe your symptoms on the next step.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="h-4 w-4 text-brand-600" />
                Clinics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(doctor.clinics ?? []).length === 0 ? (
                <p className="text-sm text-slate-500">Clinic details are not listed yet.</p>
              ) : (
                (doctor.clinics ?? []).map((clinic) => (
                  <div key={clinic.id} className="rounded-xl border border-navy-100 p-3">
                    <p className="text-sm font-semibold text-navy-900">{clinic.name}</p>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-500">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                      {clinic.address}
                      {clinic.location ? ` · ${clinic.location}` : ""}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Available slots */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Available slots</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                Choose an available time. Slots are held temporarily while you complete checkout.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => mutateSlots()}>
              <RefreshCw className="h-4 w-4" />
              Refresh availability
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {slotsLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-28 w-full" />
              ))}
            </div>
          ) : dates.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No available slots right now"
              description="This specialist has not published open availability for upcoming dates. Check back soon or browse other verified specialists."
              action={
                <Button asChild variant="outline">
                  <Link href="/doctors">Browse other specialists</Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-6">
              {dates.map((date) => (
                <div key={date}>
                  <h3 className="mb-3 text-sm font-bold text-navy-900">{formatDate(`${date}T00:00:00.000Z`, { weekday: "short" })}</h3>
                  <div className="flex flex-wrap gap-2.5">
                    {slotsByDate[date].map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleBook(slot.id)}
                        className="group rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-left transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50"
                      >
                        <span className="block text-sm font-semibold text-navy-900">
                          {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                        </span>
                        <span className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                          <Badge variant={slot.consultationMode === "Online" ? "brand" : "outline"} className="px-1.5 py-0 text-[10px]">
                            {slot.consultationMode}
                          </Badge>
                          <span>{formatCurrency(slot.consultationFee)}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reviews */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <MessageSquareQuote className="h-5 w-5 text-brand-600" />
              Patient reviews
            </CardTitle>
            <span className="inline-flex items-center gap-2 text-sm text-slate-600">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-navy-900">
                {doctor.totalReviews > 0 ? doctor.rating.toFixed(1) : "New"}
              </span>
              {doctor.totalReviews > 0 && <span>({doctor.totalReviews} reviews)</span>}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <p className="rounded-xl border border-dashed border-navy-200 bg-navy-50/40 p-6 text-center text-sm text-slate-500">
              No reviews yet. Reviews can be submitted after a completed consultation.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((review) => (
                <article key={review.id} className="rounded-2xl border border-navy-100 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={review.patient?.name} image={review.patient?.image} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {review.patient?.name ?? "Verified patient"}
                        </p>
                        <p className="text-[11px] text-slate-500">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <RatingStars rating={review.rating} />
                  </div>
                  {review.comment && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{review.comment}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
