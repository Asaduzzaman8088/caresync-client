"use client";

import { useState } from "react";
import useSWR, { mutate as globalMutate } from "swr";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiPatch, buildQuery } from "@/lib/api";
import { fetcher, useDebouncedValue } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency, formatDate } from "@/lib/utils";
import type { AdminDoctorListResult, Doctor } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

interface DecisionTarget {
  doctor: Doctor;
  status: "Approved" | "Rejected";
}

function isImageUrl(url: string | null | undefined): url is string {
  return Boolean(url && /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url));
}

function revalidateDoctorCaches() {
  return globalMutate(
    (key) =>
      typeof key === "string" &&
      (key.startsWith("/admin/doctors") ||
        key.startsWith("/analytics") ||
        key.startsWith("/doctors")),
    undefined,
    { revalidate: true },
  );
}

export function AdminDoctors() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);

  const {
    data: pendingData,
    error: pendingError,
    isLoading: pendingLoading,
    mutate: mutatePending,
  } = useSWR<{ doctors: Doctor[] }>("/admin/doctors/pending", fetcher);

  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<AdminDoctorListResult>(
    `/admin/doctors${buildQuery({
      page,
      pageSize: 8,
      search: debouncedSearch || undefined,
      verificationStatus: verificationFilter || undefined,
      isActive: activeFilter || undefined,
    })}`,
    fetcher,
  );

  const pending = pendingData?.doctors ?? [];
  const doctors = data?.doctors ?? [];

  const [decision, setDecision] = useState<DecisionTarget | null>(null);
  const [reason, setReason] = useState("");
  const [decisionError, setDecisionError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function openDecision(doctor: Doctor, status: "Approved" | "Rejected") {
    setDecision({ doctor, status });
    setReason("");
    setDecisionError("");
  }

  async function handleDecision() {
    if (!decision) return;
    const trimmedReason = reason.trim();
    if (decision.status === "Rejected" && !trimmedReason) {
      setDecisionError("Please provide a reason for rejecting this doctor profile.");
      return;
    }
    if (trimmedReason.length > 1000) {
      setDecisionError("Rejection reason must be 1000 characters or fewer.");
      return;
    }
    setVerifying(true);
    setDecisionError("");
    try {
      await apiPatch(`/admin/doctors/${decision.doctor.id}/verify`, {
        status: decision.status,
        ...(decision.status === "Rejected" ? { reason: trimmedReason } : {}),
      });
      toast.success(
        decision.status === "Approved"
          ? `Dr. ${decision.doctor.fullName} is now verified and visible to patients.`
          : `Dr. ${decision.doctor.fullName}'s profile was rejected and the doctor can update it.`,
      );
      setDecision(null);
      await revalidateDoctorCaches();
    } catch (err) {
      const message = extractErrorMessage(err);
      setDecisionError(message);
      toast.error(message);
    } finally {
      setVerifying(false);
    }
  }

  async function handleToggleActive(doctor: Doctor) {
    setTogglingId(doctor.id);
    try {
      await apiPatch(`/doctors/${doctor.id}/status`, { isActive: !doctor.isActive });
      toast.success(
        doctor.isActive
          ? `Dr. ${doctor.fullName} was deactivated and is hidden from the public directory.`
          : `Dr. ${doctor.fullName} was activated.`,
      );
      await revalidateDoctorCaches();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Doctors</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review license submissions, approve or reject doctor profiles, and control which
            verified specialists appear in the public directory.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void mutatePending();
            void mutate();
          }}
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-navy-900">
              Pending verification
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {pendingLoading
                ? "Checking the verification queue..."
                : `${pending.length} doctor profile${pending.length === 1 ? "" : "s"} waiting for review.`}
            </p>
          </div>
          {pending.length > 0 && <Badge variant="warning">{pending.length} pending</Badge>}
        </div>

        {pendingLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : pendingError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Unable to load pending doctors"
            description={extractErrorMessage(pendingError)}
            action={
              <Button variant="brand" size="sm" onClick={() => mutatePending()}>
                Try again
              </Button>
            }
          />
        ) : pending.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No doctors are waiting for verification"
            description="New doctor profiles appear here as soon as they are submitted. You will be notified by the overview count when someone is waiting."
          />
        ) : (
          <div className="space-y-4">
            {pending.map((doctor) => {
              const preview = isImageUrl(doctor.licenseDocument)
                ? doctor.licenseDocument
                : null;
              return (
                <Card key={doctor.id}>
                  <CardContent className="space-y-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <Avatar
                          name={doctor.user?.name ?? doctor.fullName}
                          image={doctor.user?.image}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-navy-900">Dr. {doctor.fullName}</p>
                            <StatusBadge status={doctor.verificationStatus} />
                          </div>
                          <p className="mt-0.5 text-sm text-slate-600">
                            {doctor.specialization} ·{" "}
                            {doctor.department?.name ?? "No department assigned"}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {doctor.user?.email ?? "No email on file"}
                            {doctor.user?.phone ? ` · ${doctor.user.phone}` : ""}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            Submitted {formatDate(doctor.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-700 hover:border-red-200 hover:bg-red-50"
                          onClick={() => openDecision(doctor, "Rejected")}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </Button>
                        <Button
                          variant="brand"
                          size="sm"
                          onClick={() => openDecision(doctor, "Approved")}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve
                        </Button>
                      </div>
                    </div>

                    <div className="grid gap-x-6 gap-y-2.5 rounded-xl border border-navy-100 bg-navy-50/50 p-4 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-slate-400">
                          License number
                        </p>
                        <p className="mt-1 font-medium text-navy-900">
                          {doctor.licenseNumber ?? "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-slate-400">
                          Experience
                        </p>
                        <p className="mt-1 font-medium text-navy-900">
                          {doctor.experience} year{doctor.experience === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-slate-400">
                          Consultation fee
                        </p>
                        <p className="mt-1 font-medium text-navy-900">
                          {formatCurrency(doctor.consultationFee)}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-slate-400">
                          Qualifications
                        </p>
                        <p className="mt-1 text-navy-800">
                          {doctor.qualifications.length
                            ? doctor.qualifications.join(", ")
                            : "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-slate-400">
                          Clinics
                        </p>
                        <p className="mt-1 text-navy-800">
                          {doctor.clinics?.length
                            ? doctor.clinics.map((clinic) => clinic.name).join(", ")
                            : "No clinics assigned"}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-slate-400">
                          License document
                        </p>
                        {doctor.licenseDocument ? (
                          <a
                            href={doctor.licenseDocument}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Open document <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <p className="mt-1 text-slate-500">Not provided</p>
                        )}
                      </div>
                    </div>

                    {doctor.bio && (
                      <p className="rounded-xl bg-white px-1 text-sm leading-relaxed text-slate-600">
                        {doctor.bio}
                      </p>
                    )}

                    {preview && (
                      <div className="overflow-hidden rounded-xl border border-navy-100 bg-navy-50 p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preview}
                          alt={`License document submitted by Dr. ${doctor.fullName}`}
                          className="max-h-72 w-full rounded-lg object-contain"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-navy-900">All doctor profiles</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Search every doctor profile and control whether verified profiles are active.
          </p>
        </div>

        <div className="grid gap-3 rounded-2xl border border-navy-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="admin-doctor-search">Search</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="admin-doctor-search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Name, specialization, or license number"
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-doctor-verification">Verification</Label>
            <Select
              id="admin-doctor-verification"
              value={verificationFilter}
              onChange={(event) => {
                setVerificationFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-doctor-active">Profile state</Label>
            <Select
              id="admin-doctor-active"
              value={activeFilter}
              onChange={(event) => {
                setActiveFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All profiles</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Unable to load doctors"
            description={extractErrorMessage(error)}
            action={
              <Button variant="brand" size="sm" onClick={() => mutate()}>
                Try again
              </Button>
            }
          />
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No doctor profiles match these filters"
            description="Try changing the search term, verification status, or profile state."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setVerificationFilter("");
                  setActiveFilter("");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <Card>
              <CardContent className="divide-y divide-navy-100 p-0">
                {doctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="flex flex-wrap items-start justify-between gap-4 p-4 sm:px-5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <Avatar
                        name={doctor.user?.name ?? doctor.fullName}
                        image={doctor.user?.image}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-navy-900">
                            Dr. {doctor.fullName}
                          </p>
                          <StatusBadge status={doctor.verificationStatus} />
                          <Badge variant={doctor.isActive ? "mint" : "muted"}>
                            {doctor.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {doctor.specialization} · {doctor.department?.name ?? "No department"} ·{" "}
                          {formatCurrency(doctor.consultationFee)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {doctor.user?.email ?? "No email on file"} · License{" "}
                          {doctor.licenseNumber ?? "not provided"}
                        </p>
                        {doctor.verificationStatus === "Rejected" &&
                          doctor.rejectionReason && (
                            <p className="mt-1 text-xs text-red-600">
                              Rejection reason: {doctor.rejectionReason}
                            </p>
                          )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {doctor.licenseDocument && (
                        <Button asChild variant="ghost" size="sm">
                          <a
                            href={doctor.licenseDocument}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            License <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className={
                          doctor.isActive
                            ? "text-red-700 hover:border-red-200 hover:bg-red-50"
                            : "text-mint-700 hover:border-mint-200 hover:bg-mint-50"
                        }
                        onClick={() => handleToggleActive(doctor)}
                        disabled={togglingId === doctor.id}
                      >
                        {togglingId === doctor.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : doctor.isActive ? (
                          <XCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {doctor.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}
          </>
        )}
      </section>

      <Dialog
        open={Boolean(decision)}
        onOpenChange={(open) => {
          if (!open && !verifying) setDecision(null);
        }}
      >
        <DialogContent>
          {decision && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {decision.status === "Approved"
                    ? "Approve doctor profile?"
                    : "Reject doctor profile?"}
                </DialogTitle>
                <DialogDescription>
                  Dr. {decision.doctor.fullName} · {decision.doctor.specialization}
                  {decision.doctor.licenseNumber
                    ? ` · License ${decision.doctor.licenseNumber}`
                    : ""}
                </DialogDescription>
              </DialogHeader>

              {decision.status === "Approved" ? (
                <div className="space-y-3 text-sm leading-relaxed text-slate-600">
                  <p>
                    Approving marks this profile as verified and active. The doctor becomes
                    visible in the public directory and can receive bookings for their available
                    slots.
                  </p>
                  {decision.doctor.licenseDocument && (
                    <a
                      href={decision.doctor.licenseDocument}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
                    >
                      Review submitted license document{" "}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-slate-600">
                    Rejecting hides the profile from patients. The reason is shown to the doctor
                    so they can correct their profile and resubmit for verification.
                  </p>
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-rejection-reason">Rejection reason *</Label>
                    <Textarea
                      id="admin-rejection-reason"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Explain what is missing or incorrect, for example a blurry license document or mismatched license number."
                      maxLength={1000}
                      rows={4}
                    />
                    <p className="text-[11px] text-slate-400">
                      {reason.trim().length}/1000 characters
                    </p>
                  </div>
                </div>
              )}

              <FieldError>{decisionError}</FieldError>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDecision(null)}
                  disabled={verifying}
                >
                  Cancel
                </Button>
                <Button
                  variant={decision.status === "Approved" ? "brand" : "danger"}
                  onClick={handleDecision}
                  disabled={
                    verifying ||
                    (decision.status === "Rejected" && reason.trim().length === 0)
                  }
                >
                  {verifying && <Loader2 className="h-4 w-4 animate-spin" />}
                  {verifying
                    ? "Submitting..."
                    : decision.status === "Approved"
                      ? "Approve profile"
                      : "Reject profile"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
