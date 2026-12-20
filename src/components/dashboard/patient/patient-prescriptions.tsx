"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  Download,
  FileText,
  Pill,
  Printer,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/hooks";
import { buildQuery } from "@/lib/api";
import { extractErrorMessage, formatDate, formatDateTime } from "@/lib/utils";
import { downloadPrescription, printPrescription } from "@/lib/documents";
import type { Prescription, PrescriptionListResult } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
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
import { Skeleton } from "@/components/ui/skeleton";

export function PatientPrescriptions() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Prescription | null>(null);

  const { data, error, isLoading, mutate } = useSWR<PrescriptionListResult>(
    `/prescriptions${buildQuery({ page, pageSize: 5 })}`,
    fetcher,
  );
  const prescriptions = data?.prescriptions ?? [];

  function handlePrint(prescription: Prescription) {
    const opened = printPrescription(prescription);
    if (!opened) toast.error("Please allow pop-ups to print this prescription.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">My prescriptions</h1>
          <p className="mt-1 text-sm text-slate-600">
            Digital prescriptions issued by your doctors after completed consultations. Download a
            text copy or open a print-ready version.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => mutate()}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-40 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load prescriptions"
          description={extractErrorMessage(error)}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No prescriptions yet"
          description="After a completed consultation, your doctor can issue a digital prescription. It will appear here automatically."
        />
      ) : (
        <>
          <div className="space-y-4">
            {prescriptions.map((prescription) => (
              <Card key={prescription.id}>
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Diagnosis
                      </p>
                      <h2 className="mt-1 text-base font-bold text-navy-900">
                        {prescription.diagnosis}
                      </h2>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Dr. {prescription.doctor?.fullName ?? "CareSync specialist"} ·{" "}
                        {prescription.doctor?.specialization ?? ""} · Issued{" "}
                        {formatDate(prescription.createdAt)}
                      </p>
                    </div>
                    <span className="rounded-full bg-mint-50 px-3 py-1 text-xs font-semibold text-mint-800">
                      {prescription.medications.length} medication
                      {prescription.medications.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="grid gap-2 rounded-xl bg-navy-50/50 p-3 text-xs sm:grid-cols-2">
                    {prescription.medications.map((medication, index) => (
                      <div key={`${medication.name}-${index}`} className="flex items-start gap-2">
                        <Pill className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                        <span>
                          <strong className="text-navy-900">{medication.name}</strong> ·{" "}
                          {medication.dosage} · {medication.frequency} · {medication.duration}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="brand" size="sm" onClick={() => setSelected(prescription)}>
                      <FileText className="h-4 w-4" />
                      View details
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadPrescription(prescription)}
                    >
                      <Download className="h-4 w-4" />
                      Download .txt
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handlePrint(prescription)}>
                      <Printer className="h-4 w-4" />
                      Print / PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}
        </>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Digital prescription</DialogTitle>
                <DialogDescription>
                  Issued {formatDateTime(selected.createdAt)} · Ref{" "}
                  {selected.id.slice(-8).toUpperCase()}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid gap-3 rounded-2xl border border-navy-100 bg-navy-50/40 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Doctor
                    </p>
                    <p className="mt-1 font-semibold text-navy-900">
                      Dr. {selected.doctor?.fullName ?? "CareSync specialist"}
                    </p>
                    <p className="text-xs text-slate-600">
                      {selected.doctor?.specialization ?? ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Patient
                    </p>
                    <p className="mt-1 font-semibold text-navy-900">
                      {selected.patient?.name ?? "Patient"}
                    </p>
                    <p className="text-xs text-slate-600">{selected.patient?.email ?? ""}</p>
                  </div>
                  {selected.appointment && (
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Consultation
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {formatDate(selected.appointment.appointmentDate)} ·{" "}
                        {selected.appointment.startTime} – {selected.appointment.endTime}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Diagnosis
                  </p>
                  <p className="mt-1 whitespace-pre-wrap rounded-xl border border-navy-100 p-3 text-navy-900">
                    {selected.diagnosis}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Medications
                  </p>
                  <div className="mt-2 space-y-2">
                    {selected.medications.map((medication, index) => (
                      <div
                        key={`${medication.name}-${index}`}
                        className="rounded-xl border border-navy-100 p-3"
                      >
                        <p className="font-semibold text-navy-900">
                          {index + 1}. {medication.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          {medication.dosage} · {medication.frequency} · for {medication.duration}
                        </p>
                        {medication.notes && (
                          <p className="mt-1 text-xs text-slate-500">Note: {medication.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {selected.instructions && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Instructions
                    </p>
                    <p className="mt-1 whitespace-pre-wrap rounded-xl border border-mint-200 bg-mint-50/60 p-3 text-sm text-navy-900">
                      {selected.instructions}
                    </p>
                  </div>
                )}

                {selected.consultationNotes && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Consultation notes
                    </p>
                    <p className="mt-1 whitespace-pre-wrap rounded-xl border border-navy-100 p-3 text-sm text-slate-700">
                      {selected.consultationNotes}
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => downloadPrescription(selected)}
                >
                  <Download className="h-4 w-4" />
                  Download .txt
                </Button>
                <Button variant="brand" onClick={() => handlePrint(selected)}>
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
