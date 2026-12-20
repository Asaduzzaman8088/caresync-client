"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR, { mutate as globalMutate } from "swr";
import {
  AlertTriangle,
  Building2,
  CalendarPlus,
  Clock,
  Filter,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { apiDelete, apiPatch, apiPost, buildQuery } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import {
  extractErrorMessage,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
  todayIso,
} from "@/lib/utils";
import type { Clinic, Slot, SlotListResult } from "@/types";
import { OperatorVerificationBanner } from "@/components/dashboard/operator/verification-banner";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, Input, Label, Select } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

function tomorrowIso() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

interface SlotFormState {
  clinicId: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: string;
  mode: "Online" | "In-Person";
}

interface EditSlotFormState {
  clinicId: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: string;
  mode: "Online" | "In-Person";
}

function ClinicOptions({
  clinics,
  extra,
}: {
  clinics: Clinic[];
  extra?: { id: string; name: string } | null;
}) {
  const extraMissing = extra && !clinics.some((clinic) => clinic.id === extra.id);
  return (
    <>
      <option value="">Select a clinic</option>
      {clinics.map((clinic) => (
        <option key={clinic.id} value={clinic.id}>
          {clinic.name} — {clinic.location || clinic.address}
        </option>
      ))}
      {extraMissing && extra && <option value={extra.id}>{extra.name}</option>}
    </>
  );
}

export function OperatorSchedule() {
  const { doctor } = useAuth();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState<SlotFormState>({
    clinicId: "",
    date: "",
    startTime: "",
    endTime: "",
    fee: "",
    mode: "In-Person",
  });

  const [editTarget, setEditTarget] = useState<Slot | null>(null);
  const [editForm, setEditForm] = useState<EditSlotFormState>({
    clinicId: "",
    date: "",
    startTime: "",
    endTime: "",
    fee: "",
    mode: "In-Person",
  });
  const [editError, setEditError] = useState("");
  const [updating, setUpdating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Slot | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const { data: clinicData, isLoading: clinicsLoading } = useSWR<{ clinics: Clinic[] }>(
    "/clinics",
    fetcher,
  );
  const {
    data: slotData,
    error: slotError,
    isLoading: slotsLoading,
    mutate: mutateSlots,
  } = useSWR<SlotListResult>(
    doctor
      ? `/slots${buildQuery({
          mine: "true",
          page,
          pageSize: 6,
          status: statusFilter || undefined,
          date: dateFilter || undefined,
        })}`
      : null,
    fetcher,
  );

  const clinics = clinicData?.clinics ?? [];
  const eligibleClinics = clinics.filter((clinic) =>
    (doctor?.clinicIds ?? []).includes(clinic.id),
  );
  const slots = slotData?.slots ?? [];

  const selectedClinicId =
    form.clinicId && eligibleClinics.some((clinic) => clinic.id === form.clinicId)
      ? form.clinicId
      : eligibleClinics[0]?.id ?? "";
  const effectiveDate = form.date || tomorrowIso();
  const effectiveFee =
    form.fee !== "" ? form.fee : String((doctor?.consultationFee ?? 0) / 100);
  const canCreate = Boolean(doctor && eligibleClinics.length > 0);

  async function refreshAll() {
    await mutateSlots();
    await globalMutate(
      (key) => typeof key === "string" && key.startsWith("/analytics"),
      undefined,
      { revalidate: true },
    );
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    if (!doctor) {
      toast.error("Create your doctor profile before publishing slots.");
      return;
    }
    if (!selectedClinicId) {
      toast.error("Select a clinic for this slot.");
      return;
    }
    if (!form.startTime || !form.endTime) {
      toast.error("Enter both a start time and an end time.");
      return;
    }
    if (form.endTime <= form.startTime) {
      toast.error("End time must be after start time.");
      return;
    }
    const feeNumber = Number(effectiveFee);
    if (!Number.isFinite(feeNumber) || feeNumber < 0) {
      toast.error("Enter a valid consultation fee of 0 or more.");
      return;
    }

    setCreating(true);
    try {
      await apiPost("/slots", {
        clinicId: selectedClinicId,
        date: effectiveDate,
        startTime: form.startTime,
        endTime: form.endTime,
        consultationFee: Math.round(feeNumber * 100),
        consultationMode: form.mode,
      });
      toast.success(
        `Slot created for ${formatDate(effectiveDate)} at ${formatTime(form.startTime)}.`,
      );
      setForm((previous) => ({
        ...previous,
        startTime: "",
        endTime: "",
        fee: "",
      }));
      setPage(1);
      await refreshAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  function openEdit(slot: Slot) {
    setEditTarget(slot);
    setEditError("");
    setEditForm({
      clinicId: slot.clinicId,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      fee: String(slot.consultationFee / 100),
      mode: slot.consultationMode,
    });
  }

  async function handleUpdate(event: React.FormEvent) {
    event.preventDefault();
    if (!editTarget) return;
    if (!editForm.clinicId) {
      setEditError("Select a clinic.");
      return;
    }
    if (!editForm.startTime || !editForm.endTime) {
      setEditError("Enter both a start time and an end time.");
      return;
    }
    if (editForm.endTime <= editForm.startTime) {
      setEditError("End time must be after start time.");
      return;
    }
    const feeNumber = Number(editForm.fee);
    if (!Number.isFinite(feeNumber) || feeNumber < 0) {
      setEditError("Enter a valid consultation fee of 0 or more.");
      return;
    }
    setUpdating(true);
    setEditError("");
    try {
      await apiPatch(`/slots/${editTarget.id}`, {
        clinicId: editForm.clinicId,
        date: editForm.date,
        startTime: editForm.startTime,
        endTime: editForm.endTime,
        consultationFee: Math.round(feeNumber * 100),
        consultationMode: editForm.mode,
      });
      toast.success("Slot updated.");
      setEditTarget(null);
      await refreshAll();
    } catch (err) {
      const message = extractErrorMessage(err);
      setEditError(message);
      toast.error(message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await apiDelete(`/slots/${deleteTarget.id}`);
      toast.success("Slot deleted.");
      setDeleteTarget(null);
      await refreshAll();
    } catch (err) {
      const message = extractErrorMessage(err);
      setDeleteError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
          Schedule &amp; availability
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish future consultation slots from your associated clinics. Overlapping or past slots
          are rejected by the server, and reserved or booked slots cannot be edited or deleted.
        </p>
      </div>

      <OperatorVerificationBanner doctor={doctor} />

      {!doctor ? (
        <EmptyState
          icon={CalendarPlus}
          title="Doctor profile required"
          description="Create your doctor profile first, then add at least one clinic to publish availability."
          action={
            <Button asChild variant="brand">
              <Link href="/dashboard/operator?tab=profile">Create doctor profile</Link>
            </Button>
          }
        />
      ) : (
        <>
          {!clinicsLoading && eligibleClinics.length === 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
              <p className="flex items-start gap-2 text-sm text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                Add at least one clinic to your doctor profile before creating consultation slots.
              </p>
              <Button asChild variant="outline" size="sm" className="shrink-0 border-amber-300 bg-white">
                <Link href="/dashboard/operator?tab=profile">Edit profile</Link>
              </Button>
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
            <Card className="h-fit">
              <CardContent className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Plus className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-navy-900">Create a slot</h2>
                    <p className="text-xs text-slate-500">
                      Fee defaults to your profile consultation fee.
                    </p>
                  </div>
                </div>
                <form onSubmit={handleCreate} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="slot-clinic">Clinic *</Label>
                    <Select
                      id="slot-clinic"
                      value={selectedClinicId}
                      onChange={(event) =>
                        setForm({ ...form, clinicId: event.target.value })
                      }
                      disabled={!canCreate || creating}
                      required
                    >
                      <ClinicOptions clinics={eligibleClinics} />
                    </Select>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="slot-date">Date *</Label>
                      <Input
                        id="slot-date"
                        type="date"
                        min={todayIso()}
                        value={effectiveDate}
                        onChange={(event) =>
                          setForm({ ...form, date: event.target.value })
                        }
                        disabled={!canCreate || creating}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="slot-mode">Mode *</Label>
                      <Select
                        id="slot-mode"
                        value={form.mode}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            mode: event.target.value as "Online" | "In-Person",
                          })
                        }
                        disabled={!canCreate || creating}
                      >
                        <option value="In-Person">In-Person</option>
                        <option value="Online">Online</option>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="slot-start">Start time *</Label>
                      <Input
                        id="slot-start"
                        type="time"
                        value={form.startTime}
                        onChange={(event) =>
                          setForm({ ...form, startTime: event.target.value })
                        }
                        disabled={!canCreate || creating}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="slot-end">End time *</Label>
                      <Input
                        id="slot-end"
                        type="time"
                        value={form.endTime}
                        onChange={(event) =>
                          setForm({ ...form, endTime: event.target.value })
                        }
                        disabled={!canCreate || creating}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="slot-fee">Consultation fee (USD) *</Label>
                    <Input
                      id="slot-fee"
                      type="number"
                      min={0}
                      step="0.01"
                      value={effectiveFee}
                      onChange={(event) => setForm({ ...form, fee: event.target.value })}
                      disabled={!canCreate || creating}
                      required
                    />
                    <p className="text-xs text-slate-500">
                      Stored as minor units on the server; Stripe checkout charges this amount.
                    </p>
                  </div>
                  <Button
                    type="submit"
                    variant="brand"
                    className="w-full"
                    disabled={!canCreate || creating || clinicsLoading}
                  >
                    {creating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CalendarPlus className="h-4 w-4" />
                    )}
                    {creating ? "Creating slot..." : "Publish slot"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-navy-100 bg-white p-4">
                <div className="w-full space-y-1.5 sm:w-44">
                  <Label htmlFor="slot-status-filter" className="inline-flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5" />
                    Status
                  </Label>
                  <Select
                    id="slot-status-filter"
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All statuses</option>
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Booked">Booked</option>
                  </Select>
                </div>
                <div className="w-full space-y-1.5 sm:w-44">
                  <Label htmlFor="slot-date-filter">Date</Label>
                  <Input
                    id="slot-date-filter"
                    type="date"
                    value={dateFilter}
                    onChange={(event) => {
                      setDateFilter(event.target.value);
                      setPage(1);
                    }}
                  />
                </div>
                {dateFilter && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDateFilter("");
                      setPage(1);
                    }}
                  >
                    Clear date
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void mutateSlots()}
                  className="sm:ml-auto"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </Button>
              </div>

              {slotsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} className="h-32 w-full" />
                  ))}
                </div>
              ) : slotError ? (
                <EmptyState
                  icon={AlertTriangle}
                  title="Unable to load slots"
                  description={extractErrorMessage(slotError)}
                  action={
                    <Button variant="brand" onClick={() => mutateSlots()}>
                      Try again
                    </Button>
                  }
                />
              ) : slots.length === 0 ? (
                <EmptyState
                  icon={CalendarPlus}
                  title={
                    statusFilter || dateFilter
                      ? "No slots match your filters"
                      : "No upcoming slots"
                  }
                  description={
                    statusFilter || dateFilter
                      ? "Try clearing the filters or create a new slot for another date."
                      : "Create your first future consultation slot using the form."
                  }
                />
              ) : (
                <>
                  <div className="space-y-3">
                    {slots.map((slot) => (
                      <Card key={slot.id}>
                        <CardContent className="p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-bold text-navy-900">
                                  {formatDate(slot.date)}
                                </p>
                                <Badge variant={slot.consultationMode === "Online" ? "brand" : "outline"}>
                                  {slot.consultationMode}
                                </Badge>
                                <StatusBadge status={slot.status} />
                              </div>
                              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5 text-brand-600" />
                                  {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Building2 className="h-3.5 w-3.5 text-brand-600" />
                                  {slot.clinic
                                    ? `${slot.clinic.name}, ${slot.clinic.address}`
                                    : "Clinic unavailable"}
                                </span>
                              </p>
                              {slot.status === "Reserved" && slot.reservationExpiresAt && (
                                <p className="mt-1.5 text-xs text-amber-700">
                                  Held for a patient until{" "}
                                  {formatDateTime(slot.reservationExpiresAt)}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-lg font-extrabold text-navy-900">
                                {formatCurrency(slot.consultationFee)}
                              </span>
                              {slot.status === "Available" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openEdit(slot)}
                                  >
                                    <Pencil className="h-4 w-4" />
                                    Edit
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-red-600 hover:border-red-200 hover:bg-red-50"
                                    onClick={() => {
                                      setDeleteTarget(slot);
                                      setDeleteError("");
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Delete
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                          {slot.status !== "Available" && (
                            <p className="mt-3 border-t border-navy-100 pt-2 text-[11px] text-slate-500">
                              {slot.status === "Reserved"
                                ? "Reserved slots unlock automatically if the patient's payment reservation expires."
                                : "Booked slots are linked to a confirmed appointment and cannot be modified."}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  {slotData && (
                    <Pagination pagination={slotData.pagination} onPageChange={setPage} />
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => {
          if (!open && !updating) setEditTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit slot</DialogTitle>
            <DialogDescription>
              Only available slots can be modified. Overlapping times are rejected.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-slot-clinic">Clinic *</Label>
              <Select
                id="edit-slot-clinic"
                value={editForm.clinicId}
                onChange={(event) =>
                  setEditForm({ ...editForm, clinicId: event.target.value })
                }
                required
              >
                <ClinicOptions
                  clinics={eligibleClinics}
                  extra={
                    editTarget?.clinic
                      ? { id: editTarget.clinic.id, name: editTarget.clinic.name }
                      : null
                  }
                />
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-slot-date">Date *</Label>
                <Input
                  id="edit-slot-date"
                  type="date"
                  min={todayIso()}
                  value={editForm.date}
                  onChange={(event) =>
                    setEditForm({ ...editForm, date: event.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-slot-mode">Mode *</Label>
                <Select
                  id="edit-slot-mode"
                  value={editForm.mode}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      mode: event.target.value as "Online" | "In-Person",
                    })
                  }
                >
                  <option value="In-Person">In-Person</option>
                  <option value="Online">Online</option>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-slot-start">Start time *</Label>
                <Input
                  id="edit-slot-start"
                  type="time"
                  value={editForm.startTime}
                  onChange={(event) =>
                    setEditForm({ ...editForm, startTime: event.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-slot-end">End time *</Label>
                <Input
                  id="edit-slot-end"
                  type="time"
                  value={editForm.endTime}
                  onChange={(event) =>
                    setEditForm({ ...editForm, endTime: event.target.value })
                  }
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-slot-fee">Consultation fee (USD) *</Label>
              <Input
                id="edit-slot-fee"
                type="number"
                min={0}
                step="0.01"
                value={editForm.fee}
                onChange={(event) => setEditForm({ ...editForm, fee: event.target.value })}
                required
              />
            </div>
            <FieldError>{editError}</FieldError>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditTarget(null)}
                disabled={updating}
              >
                Cancel
              </Button>
              <Button type="submit" variant="brand" disabled={updating}>
                {updating && <Loader2 className="h-4 w-4 animate-spin" />}
                {updating ? "Saving..." : "Save slot"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this slot?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `${formatDate(deleteTarget.date)} · ${formatTime(deleteTarget.startTime)} – ${formatTime(deleteTarget.endTime)}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-slate-600">
            This removes the available slot from your schedule. Patients will no longer be able to
            book this time. This action cannot be undone.
          </p>
          <FieldError>{deleteError}</FieldError>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Keep slot
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={deleting}>
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              {deleting ? "Deleting..." : "Delete slot"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
