"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR, { mutate as globalMutate } from "swr";
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  CreditCard,
  FileText,
  Loader2,
  MapPin,
  RefreshCw,
  Star,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiPatch, apiPost } from "@/lib/api";
import { buildQuery } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency, formatDate, formatTime } from "@/lib/utils";
import type {
  Appointment,
  AppointmentListResult,
  Review,
  ReviewListResult,
} from "@/types";
import { useAuth } from "@/providers/auth-provider";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, Label, Select, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "Pending", label: "Pending" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "In-Progress", label: "In Progress" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
];

function mutatePatientData() {
  return globalMutate(
    (key) =>
      typeof key === "string" &&
      (key.startsWith("/appointments") ||
        key.startsWith("/payments") ||
        key.startsWith("/reviews") ||
        key.startsWith("/prescriptions")),
    undefined,
    { revalidate: true },
  );
}

export function PatientAppointments() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [payingId, setPayingId] = useState<string | null>(null);

  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<Appointment | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<AppointmentListResult>(
    `/appointments/my${buildQuery({ page, pageSize: 6, status: status || undefined })}`,
    fetcher,
    { refreshInterval: 15_000 },
  );
  const { data: reviewData } = useSWR<ReviewListResult>(
    user ? `/reviews?patientId=${user.id}&pageSize=100` : null,
    fetcher,
  );
  const reviewedAppointmentIds = new Set(
    (reviewData?.reviews ?? []).map((review: Review) => review.appointmentId),
  );

  const appointments = data?.appointments ?? [];

  async function handlePay(appointment: Appointment) {
    setPayingId(appointment.id);
    try {
      const result = await apiPost<{ checkoutUrl: string }>("/payments/create-checkout-session", {
        appointmentId: appointment.id,
      });
      window.location.assign(result.checkoutUrl);
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setPayingId(null);
      void mutate();
    }
  }

  function openCancel(appointment: Appointment) {
    setCancelTarget(appointment);
    setCancelReason("");
    setCancelError("");
  }

  async function handleCancel() {
    if (!cancelTarget) return;
    if (cancelReason.trim().length < 3) {
      setCancelError("Please provide a short cancellation reason (at least 3 characters).");
      return;
    }
    setCancelling(true);
    setCancelError("");
    try {
      await apiPatch(`/appointments/${cancelTarget.id}/cancel`, {
        reason: cancelReason.trim(),
      });
      toast.success(
        cancelTarget.paymentStatus === "Paid"
          ? "Appointment cancelled. Your refund has been initiated."
          : "Appointment cancelled and the slot was released.",
      );
      setCancelTarget(null);
      await mutatePatientData();
    } catch (err) {
      const message = extractErrorMessage(err);
      setCancelError(message);
      toast.error(message);
    } finally {
      setCancelling(false);
    }
  }

  function openReview(appointment: Appointment) {
    setReviewTarget(appointment);
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
  }

  async function handleReviewSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!reviewTarget) return;
    if (reviewRating < 1 || reviewRating > 5) {
      setReviewError("Select a rating between 1 and 5 stars.");
      return;
    }
    setSubmittingReview(true);
    setReviewError("");
    try {
      await apiPost("/reviews", {
        appointmentId: reviewTarget.id,
        rating: reviewRating,
        comment: reviewComment.trim() || null,
      });
      toast.success("Thank you! Your review was submitted.");
      setReviewTarget(null);
      await mutatePatientData();
    } catch (err) {
      const message = extractErrorMessage(err);
      setReviewError(message);
      toast.error(message);
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">My appointments</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage bookings, complete pending payments, cancel visits, and review completed
            consultations.
          </p>
        </div>
        <Button asChild variant="brand">
          <Link href="/doctors">
            <CalendarDays className="h-4 w-4" />
            Book new appointment
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-navy-100 bg-white p-4">
        <div className="w-full space-y-1.5 sm:w-56">
          <Label htmlFor="appointment-status-filter">Status</Label>
          <Select
            id="appointment-status-filter"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={() => mutate()} className="sm:ml-auto">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-52 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load appointments"
          description={error instanceof Error ? error.message : "Please try again."}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={status ? `No ${status.toLowerCase()} appointments` : "No appointments yet"}
          description={
            status
              ? "Try another status filter or book a new consultation."
              : "Find a verified specialist and reserve an available consultation slot."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {status && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setStatus("");
                    setPage(1);
                  }}
                >
                  Clear filter
                </Button>
              )}
              <Button asChild variant="brand">
                <Link href="/doctors">Find a specialist</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {appointments.map((appointment) => {
              const isPendingPayment =
                appointment.status === "Pending" && appointment.paymentStatus === "Pending";
              const canCancel = ["Pending", "Confirmed"].includes(appointment.status);
              const isCompleted = appointment.status === "Completed";
              const hasReview = reviewedAppointmentIds.has(appointment.id);
              return (
                <article
                  key={appointment.id}
                  className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-[0_10px_35px_-28px_rgba(7,36,56,0.28)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-100 bg-navy-50/50 px-5 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={appointment.status} />
                      <StatusBadge status={appointment.paymentStatus} />
                      <Badge variant={appointment.consultationMode === "Online" ? "brand" : "outline"}>
                        {appointment.consultationMode}
                      </Badge>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">
                      #{appointment.id.slice(-8).toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-navy-900">
                          Dr. {appointment.doctor?.fullName ?? "CareSync specialist"}
                        </h2>
                        <p className="text-sm text-brand-700">
                          {appointment.doctor?.specialization ?? "Specialist"}
                        </p>
                        <div className="mt-2 grid gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5 text-brand-600" />
                            {formatDate(appointment.appointmentDate)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-brand-600" />
                            {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                          </span>
                          {appointment.clinic && (
                            <span className="inline-flex items-start gap-1.5 sm:col-span-2">
                              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                              {appointment.clinic.name}, {appointment.clinic.address}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                          Fee
                        </p>
                        <p className="text-xl font-extrabold text-navy-900">
                          {formatCurrency(appointment.consultationFee)}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3 rounded-xl bg-navy-50/50 p-3 text-xs text-slate-600 sm:grid-cols-2">
                      <div>
                        <p className="font-semibold text-navy-800">Symptoms</p>
                        <p className="mt-1 whitespace-pre-wrap leading-relaxed">{appointment.symptoms}</p>
                      </div>
                      {appointment.medicalHistory && (
                        <div>
                          <p className="font-semibold text-navy-800">Medical history</p>
                          <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                            {appointment.medicalHistory}
                          </p>
                        </div>
                      )}
                    </div>

                    {appointment.status === "Cancelled" && appointment.cancellationReason && (
                      <p className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-800">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          <strong>Cancellation reason:</strong> {appointment.cancellationReason}
                        </span>
                      </p>
                    )}

                    {isPendingPayment && (
                      <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          Payment is still pending. Complete checkout before the reservation
                          expires, otherwise the slot is released automatically.
                        </span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-navy-100 pt-4">
                      {appointment.consultationMode === "Online" && appointment.paymentStatus === "Paid" && ["Confirmed", "In-Progress"].includes(appointment.status) && (
                        appointment.meetingUrl ? <Button asChild variant="brand" size="sm"><a href={appointment.meetingUrl} target="_blank" rel="noopener noreferrer">Join video consultation</a></Button> : <span className="text-xs text-slate-500">Your specialist will provide the video meeting link here.</span>
                      )}
                      {isPendingPayment && (
                        <Button
                          variant="brand"
                          size="sm"
                          onClick={() => handlePay(appointment)}
                          disabled={payingId === appointment.id}
                        >
                          {payingId === appointment.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CreditCard className="h-4 w-4" />
                          )}
                          {payingId === appointment.id ? "Starting checkout..." : "Pay now"}
                        </Button>
                      )}
                      {canCancel && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:border-red-200 hover:bg-red-50"
                          onClick={() => openCancel(appointment)}
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel appointment
                        </Button>
                      )}
                      {isCompleted && appointment.prescriptionId && (
                        <Button asChild variant="outline" size="sm">
                          <Link href="/dashboard/patient?tab=prescriptions">
                            <FileText className="h-4 w-4" />
                            View prescription
                          </Link>
                        </Button>
                      )}
                      {isCompleted && !hasReview && (
                        <Button variant="brand" size="sm" onClick={() => openReview(appointment)}>
                          <Star className="h-4 w-4" />
                          Write a review
                        </Button>
                      )}
                      {isCompleted && hasReview && (
                        <Badge variant="mint">
                          <Star className="h-3.5 w-3.5" />
                          Review submitted
                        </Badge>
                      )}
                      {isCompleted && !appointment.prescriptionId && (
                        <span className="text-xs text-slate-500">
                          No prescription was issued for this visit.
                        </span>
                      )}
                      {appointment.doctor && (
                        <Button asChild variant="ghost" size="sm" className="sm:ml-auto">
                          <Link href={`/doctors/${appointment.doctor.id}`}>
                            <Stethoscope className="h-4 w-4" />
                            Doctor profile
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}
        </>
      )}

      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelling) setCancelTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this appointment?</DialogTitle>
            <DialogDescription>
              {cancelTarget
                ? `Dr. ${cancelTarget.doctor?.fullName ?? "your doctor"} on ${formatDate(cancelTarget.appointmentDate)} at ${formatTime(cancelTarget.startTime)}.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {cancelTarget?.paymentStatus === "Paid" && cancelTarget.consultationFee > 0 && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                This appointment was paid. Cancelling will release the slot and automatically
                initiate a refund to your original payment method.
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="patient-cancel-reason">Cancellation reason *</Label>
              <Textarea
                id="patient-cancel-reason"
                rows={3}
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                placeholder="Tell us why you need to cancel."
                maxLength={500}
              />
            </div>
            <FieldError>{cancelError}</FieldError>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelTarget(null)}
              disabled={cancelling}
            >
              Keep appointment
            </Button>
            <Button
              variant="danger"
              onClick={handleCancel}
              disabled={cancelling || cancelReason.trim().length < 3}
            >
              {cancelling && <Loader2 className="h-4 w-4 animate-spin" />}
              {cancelling ? "Cancelling..." : "Confirm cancellation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open && !submittingReview) setReviewTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review your consultation</DialogTitle>
            <DialogDescription>
              {reviewTarget
                ? `Share your experience with Dr. ${reviewTarget.doctor?.fullName ?? "your doctor"} on ${formatDate(reviewTarget.appointmentDate)}.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Rating *</Label>
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={reviewRating === value}
                    aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    onClick={() => setReviewRating(value)}
                    className="rounded-lg p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                  >
                    <Star
                      className={
                        value <= reviewRating
                          ? "h-7 w-7 fill-amber-400 text-amber-400"
                          : "h-7 w-7 text-slate-300"
                      }
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-semibold text-navy-900">
                  {reviewRating}/5
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="review-comment">Comment (optional)</Label>
              <Textarea
                id="review-comment"
                rows={4}
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                placeholder="What went well? Your feedback helps other patients choose a doctor."
                maxLength={1000}
              />
            </div>
            <FieldError>{reviewError}</FieldError>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewTarget(null)}
                disabled={submittingReview}
              >
                Cancel
              </Button>
              <Button type="submit" variant="brand" disabled={submittingReview}>
                {submittingReview && <Loader2 className="h-4 w-4 animate-spin" />}
                {submittingReview ? "Submitting..." : "Submit review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
