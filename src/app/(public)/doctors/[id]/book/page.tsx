"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import useSWR from "swr";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { apiPost } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency, formatDate, formatTime } from "@/lib/utils";
import type { Appointment, Doctor, SlotListResult } from "@/types";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, Label, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";

function BookingFlow() {
  const params = useParams<{ id: string }>();
  const doctorId = params.id;
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedSlot = searchParams.get("slotId") ?? "";

  const { data: doctorData, error: doctorError, isLoading: doctorLoading } = useSWR<{ doctor: Doctor }>(
    doctorId ? `/doctors/${doctorId}` : null,
    fetcher,
  );
  const {
    data: slotData,
    error: slotError,
    isLoading: slotsLoading,
    mutate: mutateSlots,
  } = useSWR<SlotListResult>(
    doctorId ? `/slots?doctorId=${doctorId}&status=Available&pageSize=100` : null,
    fetcher,
  );

  const [selectedSlotId, setSelectedSlotId] = useState(preselectedSlot);
  const [selectedDateState, setSelectedDateState] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const doctor = doctorData?.doctor;
  const slots = useMemo(() => slotData?.slots ?? [], [slotData]);
  const slotsByDate = useMemo(() => {
    return slots.reduce<Record<string, typeof slots>>((groups, slot) => {
      if (!groups[slot.date]) groups[slot.date] = [];
      groups[slot.date].push(slot);
      return groups;
    }, {});
  }, [slots]);
  const dates = useMemo(() => Object.keys(slotsByDate).sort(), [slotsByDate]);
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId) ?? null;
  const selectedDate = selectedSlot?.date || selectedDateState || dates[0] || "";

  const dateSlots = selectedDate ? slotsByDate[selectedDate] ?? [] : [];

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    if (!selectedSlot) {
      setFormError("Select an available time slot to continue.");
      return;
    }
    if (symptoms.trim().length < 10) {
      setFormError("Please describe your symptoms in at least 10 characters.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await apiPost<{ appointment: Appointment; checkoutUrl: string | null }>(
        "/appointments",
        {
          slotId: selectedSlot.id,
          symptoms: symptoms.trim(),
          medicalHistory: medicalHistory.trim() || null,
        },
      );
      if (result.checkoutUrl) {
        toast.info("Redirecting to secure Stripe checkout...");
        window.location.assign(result.checkoutUrl);
        return;
      }
      toast.success("Appointment confirmed.");
      router.push("/dashboard/patient?tab=appointments&booked=1");
    } catch (err) {
      const message = extractErrorMessage(err);
      setFormError(message);
      toast.error(message);
      await mutateSlots();
      if (message.toLowerCase().includes("slot")) {
        setSelectedSlotId("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (doctorLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-32" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (doctorError || !doctor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Stethoscope}
          title="Unable to load this doctor"
          description={doctorError instanceof Error ? doctorError.message : "The profile may be unavailable."}
          action={
            <Button asChild variant="brand">
              <Link href="/doctors">Back to specialists</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        href={`/doctors/${doctor.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to doctor profile
      </Link>

      <div className="mt-5 flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">Book an appointment</h1>
        <p className="text-sm text-slate-600">
          Select an available slot, share your symptoms, and confirm your booking. Paid
          consultations redirect to Stripe&apos;s secure checkout.
        </p>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">1</span>
                <CalendarDays className="h-5 w-5 text-brand-600" />
                Choose a date and time
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {slotsLoading ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} className="h-12 w-full" />
                  ))}
                </div>
              ) : slotError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  Unable to load slots.{" "}
                  <button type="button" onClick={() => mutateSlots()} className="font-semibold underline">
                    Try again
                  </button>
                </div>
              ) : slots.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="No available slots to book"
                  description="This doctor currently has no open availability. Please check another specialist or return later."
                  action={
                    <Button asChild variant="outline">
                      <Link href="/doctors">Browse specialists</Link>
                    </Button>
                  }
                />
              ) : (
                <>
                  <div>
                    <p className="mb-2 text-sm font-medium text-navy-900">Available dates</p>
                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                      {dates.map((date) => {
                        const active = selectedDate === date;
                        return (
                          <button
                            key={date}
                            type="button"
                            onClick={() => {
                              setSelectedDateState(date);
                              if (selectedSlot && selectedSlot.date !== date) {
                                setSelectedSlotId("");
                              }
                            }}
                            className={`min-w-[132px] rounded-xl border px-3 py-2.5 text-left transition-colors ${
                              active
                                ? "border-brand-500 bg-brand-50 text-brand-800"
                                : "border-navy-200 bg-white text-navy-800 hover:border-brand-300"
                            }`}
                          >
                            <span className="block text-xs font-medium opacity-75">
                              {formatDate(`${date}T00:00:00.000Z`, { weekday: "short" })}
                            </span>
                            <span className="mt-1 block text-xs font-semibold">
                              {slotsByDate[date]?.length ?? 0} slot{slotsByDate[date]?.length === 1 ? "" : "s"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-navy-900">Available times</p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {dateSlots.map((slot) => {
                        const active = selectedSlotId === slot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedSlotId(slot.id);
                              setSelectedDateState(slot.date);
                            }}
                            aria-pressed={active}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all ${
                              active
                                ? "border-brand-500 bg-brand-50 ring-2 ring-brand-200"
                                : "border-navy-200 bg-white hover:border-brand-300"
                            }`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-navy-900">
                                {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                              </p>
                              <p className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                                <Badge variant={slot.consultationMode === "Online" ? "brand" : "outline"} className="px-1.5 py-0 text-[10px]">
                                  {slot.consultationMode === "Online" ? (
                                    <Video className="h-2.5 w-2.5" />
                                  ) : (
                                    <MapPin className="h-2.5 w-2.5" />
                                  )}
                                  {slot.consultationMode}
                                </Badge>
                                <span>{slot.clinic?.name ?? "CareSync clinic"}</span>
                              </p>
                            </div>
                            <span className="text-sm font-bold text-navy-900">
                              {formatCurrency(slot.consultationFee)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">2</span>
                Tell the doctor about your visit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="booking-symptoms">Symptoms and reason for visit *</Label>
                <Textarea
                  id="booking-symptoms"
                  value={symptoms}
                  onChange={(event) => setSymptoms(event.target.value)}
                  placeholder="Describe what you are experiencing, when it started, and anything that makes it better or worse."
                  minLength={10}
                  maxLength={2000}
                  required
                  rows={4}
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>At least 10 characters. Only your assigned doctor can review this.</span>
                  <span>{symptoms.length}/2000</span>
                </div>
                <FieldError>
                  {symptoms.length > 0 && symptoms.trim().length < 10
                    ? "Please add a little more detail (minimum 10 characters)."
                    : ""}
                </FieldError>
              </div>
              <div className="space-y-2">
                <Label htmlFor="booking-history">Relevant medical history (optional)</Label>
                <Textarea
                  id="booking-history"
                  value={medicalHistory}
                  onChange={(event) => setMedicalHistory(event.target.value)}
                  placeholder="Ongoing conditions, allergies, or medications the doctor should know about."
                  maxLength={3000}
                  rows={3}
                />
              </div>
              <FieldError>{formError}</FieldError>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">3</span>
                Confirm and continue
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl border border-navy-100 bg-navy-50/50 p-4 text-sm text-slate-600">
                <p className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" />
                  Your slot is reserved while you complete checkout. Stripe webhooks confirm payment
                  before an appointment is marked as confirmed.
                </p>
                <p className="mt-2 flex items-start gap-2">
                  <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  Coupon codes, cards, and payment methods are handled on Stripe&apos;s hosted page.
                </p>
              </div>
              <Button
                type="submit"
                variant="brand"
                size="lg"
                className="w-full"
                disabled={submitting || !selectedSlot}
              >
                {submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" />
                )}
                {submitting
                  ? "Reserving your slot..."
                  : selectedSlot
                    ? `Confirm booking · ${formatCurrency(selectedSlot.consultationFee)}`
                    : "Select a slot to continue"}
              </Button>
              <p className="text-center text-xs text-slate-500">
                By confirming you agree to attend the consultation or cancel it through your
                dashboard according to the booking rules.
              </p>
            </CardContent>
          </Card>
        </form>

        <aside className="space-y-5">
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle className="text-base">Booking summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar name={doctor.fullName} image={doctor.user?.image ?? null} size="lg" />
                <div>
                  <p className="font-bold text-navy-900">{doctor.fullName}</p>
                  <p className="text-xs font-medium text-brand-700">{doctor.specialization}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {doctor.experience} yrs experience · {doctor.department?.name ?? "Specialist"}
                  </p>
                </div>
              </div>

              <dl className="space-y-3 border-t border-navy-100 pt-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Date</dt>
                  <dd className="text-right font-medium text-navy-900">
                    {selectedSlot
                      ? formatDate(`${selectedSlot.date}T00:00:00.000Z`, { weekday: "short" })
                      : "Select a slot"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Time</dt>
                  <dd className="text-right font-medium text-navy-900">
                    {selectedSlot
                      ? `${formatTime(selectedSlot.startTime)} – ${formatTime(selectedSlot.endTime)}`
                      : "—"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Mode</dt>
                  <dd className="text-right">
                    {selectedSlot ? <StatusBadge status={selectedSlot.consultationMode} /> : "—"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Clinic</dt>
                  <dd className="text-right font-medium text-navy-900">
                    {selectedSlot?.clinic?.name ?? "—"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 border-t border-navy-100 pt-3">
                  <dt className="font-medium text-navy-900">Consultation fee</dt>
                  <dd className="text-lg font-extrabold text-navy-900">
                    {selectedSlot ? formatCurrency(selectedSlot.consultationFee) : "—"}
                  </dd>
                </div>
              </dl>

              <Button variant="ghost" size="sm" className="w-full" onClick={() => mutateSlots()}>
                <RefreshCw className="h-4 w-4" />
                Refresh slots
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default function DoctorBookingPage() {
  return (
    <AuthGuard roles={["User"]}>
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
            Loading booking flow...
          </div>
        }
      >
        <BookingFlow />
      </Suspense>
    </AuthGuard>
  );
}
