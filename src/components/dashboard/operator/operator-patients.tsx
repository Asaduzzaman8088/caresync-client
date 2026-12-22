"use client";

import { useState } from "react";
import useSWR, { mutate as globalMutate } from "swr";
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  Download,
  FilePlus2,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Pill,
  Plus,
  Printer,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch, apiPost, buildQuery } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import {
  extractErrorMessage,
  formatCurrency,
  formatDate,
  formatTime,
} from "@/lib/utils";
import {
  downloadPrescription,
  printPrescription,
} from "@/lib/documents";
import type {
  Appointment,
  AppointmentListResult,
  Prescription,
} from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FieldError,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "Pending", label: "Pending" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "In-Progress", label: "In Progress" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
];

interface MedicationDraft {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes: string;
}

function emptyMedication(): MedicationDraft {
  return { name: "", dosage: "", frequency: "", duration: "", notes: "" };
}

function mutateOperatorData() {
  return globalMutate(
    (key) =>
      typeof key === "string" &&
      (key.startsWith("/appointments") ||
        key.startsWith("/prescriptions") ||
        key.startsWith("/analytics") ||
        key.startsWith("/payments")),
    undefined,
    { revalidate: true },
  );
}

export function OperatorPatients() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [actionKey, setActionKey] = useState<string | null>(null);
  const [meetingTarget, setMeetingTarget] = useState<Appointment | null>(null);
  const [meetingUrl, setMeetingUrl] = useState("");
  const [meetingError, setMeetingError] = useState("");
  const [savingMeeting, setSavingMeeting] = useState(false);

  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const [rxTarget, setRxTarget] = useState<Appointment | null>(null);
  const [rxDiagnosis, setRxDiagnosis] = useState("");
  const [rxMedications, setRxMedications] = useState<MedicationDraft[]>([emptyMedication()]);
  const [rxInstructions, setRxInstructions] = useState("");
  const [rxNotes, setRxNotes] = useState("");
  const [rxError, setRxError] = useState("");
  const [savingRx, setSavingRx] = useState(false);

  const [viewLoadingId, setViewLoadingId] = useState<string | null>(null);
  const [viewed, setViewed] = useState<Prescription | null>(null);

  const { data, error, isLoading, mutate } = useSWR<AppointmentListResult>(
    `/appointments${buildQuery({
      page,
      pageSize: 6,
      status: statusFilter || undefined,
    })}`,
    fetcher,
    { refreshInterval: 15_000 },
  );
  const appointments = data?.appointments ?? [];

  async function saveMeeting(event: React.FormEvent) {
    event.preventDefault();
    if (!meetingTarget) return;
    setSavingMeeting(true);
    setMeetingError("");
    try {
      await apiPatch(`/appointments/${meetingTarget.id}/meeting`, { meetingUrl });
      toast.success("Video consultation link saved.");
      setMeetingTarget(null);
      await mutateOperatorData();
    } catch (err) {
      setMeetingError(extractErrorMessage(err));
    } finally {
      setSavingMeeting(false);
    }
  }

  async function handleStatus(
    appointment: Appointment,
    status: "Confirmed" | "In-Progress" | "Completed",
  ) {
    setActionKey(`${appointment.id}:${status}`);
    try {
      await apiPatch(`/appointments/${appointment.id}/status`, { status });
      toast.success(
        status === "Confirmed"
          ? "Appointment confirmed."
          : status === "In-Progress"
            ? "Consultation started."
            : "Appointment marked as completed.",
      );
      await mutateOperatorData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionKey(null);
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
      setCancelError("Provide a cancellation reason (at least 3 characters).");
      return;
    }
    setCancelling(true);
    setCancelError("");
    try {
      await apiPatch(`/appointments/${cancelTarget.id}/cancel`, {
        reason: cancelReason.trim(),
      });
      toast.success(
        cancelTarget.paymentStatus === "Paid" && cancelTarget.consultationFee > 0
          ? "Appointment cancelled and refund initiated."
          : "Appointment cancelled and the slot was released.",
      );
      setCancelTarget(null);
      await mutateOperatorData();
    } catch (err) {
      const message = extractErrorMessage(err);
      setCancelError(message);
      toast.error(message);
    } finally {
      setCancelling(false);
    }
  }

  function openPrescription(appointment: Appointment) {
    setRxTarget(appointment);
    setRxDiagnosis("");
    setRxMedications([emptyMedication()]);
    setRxInstructions("");
    setRxNotes("");
    setRxError("");
  }

  function updateMedication(index: number, field: keyof MedicationDraft, value: string) {
    setRxMedications((medications) =>
      medications.map((medication, itemIndex) =>
        itemIndex === index ? { ...medication, [field]: value } : medication,
      ),
    );
  }

  async function handlePrescriptionSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!rxTarget) return;
    if (rxDiagnosis.trim().length < 2) {
      setRxError("Enter a diagnosis of at least 2 characters.");
      return;
    }
    if (rxMedications.length === 0) {
      setRxError("Add at least one medication.");
      return;
    }
    for (const [index, medication] of rxMedications.entries()) {
      if (
        !medication.name.trim() ||
        !medication.dosage.trim() ||
        !medication.frequency.trim() ||
        !medication.duration.trim()
      ) {
        setRxError(
          `Complete name, dosage, frequency, and duration for medication ${index + 1}.`,
        );
        return;
      }
    }
    setSavingRx(true);
    setRxError("");
    try {
      await apiPost("/prescriptions", {
        appointmentId: rxTarget.id,
        diagnosis: rxDiagnosis.trim(),
        medications: rxMedications.map((medication) => ({
          name: medication.name.trim(),
          dosage: medication.dosage.trim(),
          frequency: medication.frequency.trim(),
          duration: medication.duration.trim(),
          notes: medication.notes.trim() || null,
        })),
        instructions: rxInstructions.trim() || null,
        consultationNotes: rxNotes.trim() || null,
      });
      toast.success("Prescription issued to the patient.");
      setRxTarget(null);
      await mutateOperatorData();
    } catch (err) {
      const message = extractErrorMessage(err);
      setRxError(message);
      toast.error(message);
    } finally {
      setSavingRx(false);
    }
  }

  async function handleViewPrescription(appointment: Appointment) {
    setViewLoadingId(appointment.id);
    try {
      const response = await apiGet<{ prescription: Prescription }>(
        `/prescriptions/appointment/${appointment.id}`,
      );
      setViewed(response.prescription);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setViewLoadingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            Patient queue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review patient symptoms, move consultations through their lifecycle, cancel with a
            reason, and issue digital prescriptions for completed visits.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => mutate()}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-navy-100 bg-white p-4">
        <div className="w-full space-y-1.5 sm:w-56">
          <Label htmlFor="operator-appointment-status">Status</Label>
          <Select
            id="operator-appointment-status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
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
        <p className="text-xs text-slate-500 sm:pb-2">
          Only appointments assigned to your doctor profile are shown.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-56 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load appointments"
          description={extractErrorMessage(error)}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={
            statusFilter
              ? `No ${statusFilter.toLowerCase()} appointments`
              : "No patient appointments yet"
          }
          description={
            statusFilter
              ? "Try a different status filter to view other appointments."
              : "Once patients book your available slots, their appointments will appear here."
          }
          action={
            statusFilter ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStatusFilter("");
                  setPage(1);
                }}
              >
                Clear filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {appointments.map((appointment) => {
              const isPendingUnpaid =
                appointment.status === "Pending" && appointment.paymentStatus !== "Paid";
              const canCancel = ["Pending", "Confirmed", "In-Progress"].includes(
                appointment.status,
              );
              const busy = actionKey?.startsWith(`${appointment.id}:`) ?? false;
              const viewing = viewLoadingId === appointment.id;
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
                      <div>
                        <h2 className="text-base font-bold text-navy-900">
                          {appointment.patient?.name ?? "Patient"}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                          {appointment.patient?.email && (
                            <a
                              href={`mailto:${appointment.patient.email}`}
                              className="inline-flex items-center gap-1.5 hover:text-brand-700"
                            >
                              <Mail className="h-3.5 w-3.5 text-brand-600" />
                              {appointment.patient.email}
                            </a>
                          )}
                          {appointment.patient?.phone && (
                            <a
                              href={`tel:${appointment.patient.phone}`}
                              className="inline-flex items-center gap-1.5 hover:text-brand-700"
                            >
                              <Phone className="h-3.5 w-3.5 text-brand-600" />
                              {appointment.patient.phone}
                            </a>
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

                    <div className="grid gap-2 rounded-xl bg-navy-50/50 p-3 text-xs text-slate-600 sm:grid-cols-2">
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

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-navy-100 p-3 text-xs">
                        <p className="font-semibold text-navy-800">Symptoms</p>
                        <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-600">
                          {appointment.symptoms}
                        </p>
                      </div>
                      <div className="rounded-xl border border-navy-100 p-3 text-xs">
                        <p className="font-semibold text-navy-800">Medical history</p>
                        <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-600">
                          {appointment.medicalHistory || "Not provided by patient."}
                        </p>
                      </div>
                    </div>

                    {appointment.status === "Cancelled" && appointment.cancellationReason && (
                      <p className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-800">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          <strong>Cancellation reason:</strong> {appointment.cancellationReason}
                        </span>
                      </p>
                    )}

                    {isPendingUnpaid && (
                      <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          Awaiting verified patient payment. You can confirm only paid
                          appointments; unpaid reservations expire automatically.
                        </span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-navy-100 pt-4">
                      {appointment.status === "Pending" && appointment.paymentStatus === "Paid" && (
                        <Button
                          variant="brand"
                          size="sm"
                          onClick={() => handleStatus(appointment, "Confirmed")}
                          disabled={busy}
                        >
                          {actionKey === `${appointment.id}:Confirmed` ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : null}
                          Confirm appointment
                        </Button>
                      )}
                      {appointment.status === "Confirmed" && (
                        <>
                          <Button
                            variant="brand"
                            size="sm"
                            onClick={() => handleStatus(appointment, "In-Progress")}
                            disabled={busy}
                          >
                            {actionKey === `${appointment.id}:In-Progress` && (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            Start consultation
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStatus(appointment, "Completed")}
                            disabled={busy}
                          >
                            {actionKey === `${appointment.id}:Completed` && (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            Mark completed
                          </Button>
                        </>
                      )}
                      {appointment.consultationMode === "Online" && appointment.paymentStatus === "Paid" && ["Confirmed", "In-Progress"].includes(appointment.status) && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => { setMeetingTarget(appointment); setMeetingUrl(appointment.meetingUrl ?? ""); setMeetingError(""); }}>
                            {appointment.meetingUrl ? "Edit video link" : "Add video link"}
                          </Button>
                          {appointment.meetingUrl && <Button asChild variant="brand" size="sm"><a href={appointment.meetingUrl} target="_blank" rel="noopener noreferrer">Join video consultation</a></Button>}
                        </>
                      )}
                      {appointment.status === "In-Progress" && (
                        <Button
                          variant="brand"
                          size="sm"
                          onClick={() => handleStatus(appointment, "Completed")}
                          disabled={busy}
                        >
                          {actionKey === `${appointment.id}:Completed` && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                          Mark completed
                        </Button>
                      )}
                      {appointment.status === "Completed" &&
                        (appointment.prescriptionId ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewPrescription(appointment)}
                            disabled={viewing}
                          >
                            {viewing ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <FileText className="h-4 w-4" />
                            )}
                            View prescription
                          </Button>
                        ) : (
                          <Button
                            variant="brand"
                            size="sm"
                            onClick={() => openPrescription(appointment)}
                            disabled={busy}
                          >
                            <FilePlus2 className="h-4 w-4" />
                            Issue prescription
                          </Button>
                        ))}
                      {canCancel && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:border-red-200 hover:bg-red-50"
                          onClick={() => openCancel(appointment)}
                          disabled={busy}
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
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

      <Dialog open={Boolean(meetingTarget)} onOpenChange={(open) => { if (!open && !savingMeeting) setMeetingTarget(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Video consultation link</DialogTitle><DialogDescription>Share a private HTTPS meeting link with this patient.</DialogDescription></DialogHeader>
          <form onSubmit={saveMeeting} className="space-y-3">
            <Label htmlFor="operator-meeting-url">Meeting URL</Label>
            <Input id="operator-meeting-url" type="url" placeholder="https://meet.google.com/..." value={meetingUrl} onChange={(event) => setMeetingUrl(event.target.value)} required />
            <FieldError>{meetingError}</FieldError>
            <DialogFooter><Button variant="outline" type="button" onClick={() => setMeetingTarget(null)} disabled={savingMeeting}>Cancel</Button><Button variant="brand" type="submit" disabled={savingMeeting}>{savingMeeting ? "Saving..." : "Save meeting link"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelling) setCancelTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel patient appointment?</DialogTitle>
            <DialogDescription>
              {cancelTarget
                ? `${cancelTarget.patient?.name ?? "Patient"} · ${formatDate(cancelTarget.appointmentDate)} at ${formatTime(cancelTarget.startTime)}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {cancelTarget?.paymentStatus === "Paid" && cancelTarget.consultationFee > 0 && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                This appointment is paid. Cancelling releases the slot and automatically initiates
                a refund to the patient&apos;s original payment method. If the refund fails, the
                cancellation is rolled back.
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="operator-cancel-reason">Cancellation reason *</Label>
              <Textarea
                id="operator-cancel-reason"
                rows={3}
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                placeholder="This reason is shown to the patient."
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
              {cancelling ? "Cancelling..." : "Cancel appointment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(rxTarget)}
        onOpenChange={(open) => {
          if (!open && !savingRx) setRxTarget(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Issue digital prescription</DialogTitle>
            <DialogDescription>
              {rxTarget
                ? `For ${rxTarget.patient?.name ?? "patient"} · completed consultation on ${formatDate(rxTarget.appointmentDate)}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rx-diagnosis">Diagnosis *</Label>
              <Textarea
                id="rx-diagnosis"
                rows={2}
                value={rxDiagnosis}
                onChange={(event) => setRxDiagnosis(event.target.value)}
                placeholder="Example: Acute viral upper respiratory tract infection"
                maxLength={1000}
                required
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <Label>Medications *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRxMedications((items) => [...items, emptyMedication()])}
                  disabled={rxMedications.length >= 20}
                >
                  <Plus className="h-4 w-4" />
                  Add medication
                </Button>
              </div>
              {rxMedications.map((medication, index) => (
                <div
                  key={index}
                  className="space-y-3 rounded-2xl border border-navy-100 bg-navy-50/40 p-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Medication {index + 1}
                    </p>
                    {rxMedications.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRxMedications((items) =>
                            items.filter((_, itemIndex) => itemIndex !== index),
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-${index}-name`}>Name *</Label>
                      <Input
                        id={`rx-med-${index}-name`}
                        value={medication.name}
                        onChange={(event) =>
                          updateMedication(index, "name", event.target.value)
                        }
                        placeholder="e.g. Paracetamol"
                        maxLength={200}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-${index}-dosage`}>Dosage *</Label>
                      <Input
                        id={`rx-med-${index}-dosage`}
                        value={medication.dosage}
                        onChange={(event) =>
                          updateMedication(index, "dosage", event.target.value)
                        }
                        placeholder="e.g. 500 mg"
                        maxLength={100}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-${index}-frequency`}>Frequency *</Label>
                      <Input
                        id={`rx-med-${index}-frequency`}
                        value={medication.frequency}
                        onChange={(event) =>
                          updateMedication(index, "frequency", event.target.value)
                        }
                        placeholder="e.g. Twice daily after meals"
                        maxLength={100}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-${index}-duration`}>Duration *</Label>
                      <Input
                        id={`rx-med-${index}-duration`}
                        value={medication.duration}
                        onChange={(event) =>
                          updateMedication(index, "duration", event.target.value)
                        }
                        placeholder="e.g. 5 days"
                        maxLength={100}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`rx-med-${index}-notes`}>Notes (optional)</Label>
                    <Input
                      id={`rx-med-${index}-notes`}
                      value={medication.notes}
                      onChange={(event) =>
                        updateMedication(index, "notes", event.target.value)
                      }
                      placeholder="e.g. Take with food"
                      maxLength={500}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="rx-instructions">Instructions (optional)</Label>
              <Textarea
                id="rx-instructions"
                rows={2}
                value={rxInstructions}
                onChange={(event) => setRxInstructions(event.target.value)}
                placeholder="Advice for the patient, follow-up timing, warning signs."
                maxLength={2000}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rx-notes">Consultation notes (optional)</Label>
              <Textarea
                id="rx-notes"
                rows={3}
                value={rxNotes}
                onChange={(event) => setRxNotes(event.target.value)}
                placeholder="Private or shared clinical notes from the consultation."
                maxLength={4000}
              />
            </div>
            <FieldError>{rxError}</FieldError>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRxTarget(null)}
                disabled={savingRx}
              >
                Cancel
              </Button>
              <Button type="submit" variant="brand" disabled={savingRx}>
                {savingRx ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FilePlus2 className="h-4 w-4" />
                )}
                {savingRx ? "Issuing..." : "Issue prescription"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(viewed)}
        onOpenChange={(open) => {
          if (!open) setViewed(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          {viewed && (
            <>
              <DialogHeader>
                <DialogTitle>Issued prescription</DialogTitle>
                <DialogDescription>
                  {viewed.patient?.name ?? "Patient"} ·{" "}
                  {viewed.appointment
                    ? formatDate(viewed.appointment.appointmentDate)
                    : formatDate(viewed.createdAt)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="rounded-2xl border border-navy-100 bg-navy-50/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Diagnosis
                  </p>
                  <p className="mt-1 font-semibold text-navy-900">{viewed.diagnosis}</p>
                </div>
                <div className="space-y-2">
                  {viewed.medications.map((medication, index) => (
                    <div key={`${medication.name}-${index}`} className="rounded-xl border border-navy-100 p-3">
                      <p className="flex items-center gap-2 font-semibold text-navy-900">
                        <Pill className="h-4 w-4 text-brand-600" />
                        {medication.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {medication.dosage} · {medication.frequency} · {medication.duration}
                      </p>
                      {medication.notes && (
                        <p className="mt-1 text-xs text-slate-500">Note: {medication.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
                {viewed.instructions && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Instructions
                    </p>
                    <p className="mt-1 whitespace-pre-wrap rounded-xl border border-mint-200 bg-mint-50/60 p-3 text-sm">
                      {viewed.instructions}
                    </p>
                  </div>
                )}
                {viewed.consultationNotes && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Consultation notes
                    </p>
                    <p className="mt-1 whitespace-pre-wrap rounded-xl border border-navy-100 p-3 text-sm text-slate-700">
                      {viewed.consultationNotes}
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => downloadPrescription(viewed)}
                >
                  <Download className="h-4 w-4" />
                  Download .txt
                </Button>
                <Button
                  variant="brand"
                  onClick={() => {
                    const opened = printPrescription(viewed);
                    if (!opened) toast.error("Please allow pop-ups to print this prescription.");
                  }}
                >
                  <Printer className="h-4 w-4" />
                  Print / PDF
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
