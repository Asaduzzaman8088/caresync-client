"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Printer,
  Receipt,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/hooks";
import { buildQuery } from "@/lib/api";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { downloadReceipt, printReceipt } from "@/lib/documents";
import type {
  Appointment,
  AppointmentListResult,
  Transaction,
  TransactionListResult,
} from "@/types";
import { StatusBadge } from "@/components/shared/status-badge";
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

export function PatientPayments() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Transaction | null>(null);

  const { data, error, isLoading, mutate } = useSWR<TransactionListResult>(
    `/payments/history${buildQuery({ page, pageSize: 8 })}`,
    fetcher,
  );
  const { data: appointmentData } = useSWR<AppointmentListResult>(
    "/appointments/my?pageSize=100",
    fetcher,
  );

  const transactions = data?.transactions ?? [];
  const appointmentMap = new Map<string, Appointment>(
    (appointmentData?.appointments ?? []).map((appointment) => [appointment.id, appointment]),
  );
  const selectedAppointment = selected
    ? appointmentMap.get(selected.appointmentId) ?? null
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Payment history</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review paid, pending, failed, and refunded transactions. Download or print receipts for
            your records.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => mutate()}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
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
          title="Unable to load payment history"
          description={error instanceof Error ? error.message : "Please try again."}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          description="When you pay for a consultation, the transaction and receipt will appear here."
        />
      ) : (
        <>
          <Card>
            <CardContent className="divide-y divide-navy-100 p-0">
              {transactions.map((transaction) => {
                const appointment = appointmentMap.get(transaction.appointmentId);
                return (
                  <div
                    key={transaction.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-navy-900">
                          {appointment?.doctor
                            ? `Dr. ${appointment.doctor.fullName}`
                            : "Consultation payment"}
                        </p>
                        <StatusBadge status={transaction.paymentStatus} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(transaction.createdAt)}
                        {appointment
                          ? ` · Appointment ${formatDate(appointment.appointmentDate)}`
                          : ""}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {transaction.id}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-right">
                        <p className="text-lg font-extrabold text-navy-900">
                          {formatCurrency(transaction.amount, transaction.currency)}
                        </p>
                        {transaction.paymentMethod && (
                          <p className="text-[11px] capitalize text-slate-500">
                            {transaction.paymentMethod.replace(/_/g, " ")}
                          </p>
                        )}
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setSelected(transaction)}>
                        <Receipt className="h-4 w-4" />
                        Receipt
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
          {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}
        </>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Payment receipt</DialogTitle>
                <DialogDescription>
                  Transaction {selected.id.slice(-8).toUpperCase()} ·{" "}
                  {formatDateTime(selected.createdAt)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 rounded-2xl border border-navy-100 bg-navy-50/40 p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500">Amount</span>
                  <span className="text-xl font-extrabold text-navy-900">
                    {formatCurrency(selected.amount, selected.currency)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500">Status</span>
                  <StatusBadge status={selected.paymentStatus} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500">Payment method</span>
                  <span className="text-navy-900 capitalize">
                    {selected.paymentMethod?.replace(/_/g, " ") ?? "—"}
                  </span>
                </div>
                {selectedAppointment && (
                  <div className="border-t border-navy-100 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Appointment
                    </p>
                    <p className="mt-1 font-semibold text-navy-900">
                      Dr. {selectedAppointment.doctor?.fullName ?? "CareSync specialist"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {formatDate(selectedAppointment.appointmentDate)} ·{" "}
                      {selectedAppointment.consultationMode}
                    </p>
                  </div>
                )}
                <div className="border-t border-navy-100 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    References
                  </p>
                  <p className="mt-1 break-all font-mono text-[11px] text-slate-600">
                    Transaction: {selected.id}
                  </p>
                  {selected.stripeSessionId && (
                    <p className="mt-0.5 break-all font-mono text-[11px] text-slate-600">
                      Session: {selected.stripeSessionId}
                    </p>
                  )}
                  {selected.stripePaymentIntentId && (
                    <p className="mt-0.5 break-all font-mono text-[11px] text-slate-600">
                      PaymentIntent: {selected.stripePaymentIntentId}
                    </p>
                  )}
                </div>
                {selected.receiptUrl && (
                  <a
                    href={selected.receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    Open official Stripe receipt <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => void downloadReceipt(selected, selectedAppointment).catch(() => toast.error("Could not download the PDF receipt."))}
                >
                  <Download className="h-4 w-4" />
                  Download PDF receipt
                </Button>
                <Button
                  variant="brand"
                  onClick={() => {
                    const opened = printReceipt(selected, selectedAppointment);
                    if (!opened) {
                      toast.error("Please allow pop-ups to print this receipt.");
                    }
                  }}
                >
                  <Printer className="h-4 w-4" />
                  Print receipt
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
