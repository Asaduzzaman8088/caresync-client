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
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { buildQuery } from "@/lib/api";
import { fetcher, useDebouncedValue } from "@/lib/hooks";
import {
  extractErrorMessage,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
} from "@/lib/utils";
import { downloadReceipt, printReceipt } from "@/lib/documents";
import type {
  Appointment,
  Transaction,
  TransactionListResult,
} from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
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
import { Input, Label, Select } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminTransactions() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [selected, setSelected] = useState<Transaction | null>(null);

  const { data, error, isLoading, mutate } = useSWR<TransactionListResult>(
    `/admin/transactions${buildQuery({
      page,
      pageSize: 10,
      search: debouncedSearch || undefined,
      paymentStatus: statusFilter || undefined,
    })}`,
    fetcher,
  );

  const { data: appointmentData, isLoading: appointmentLoading } = useSWR<{
    appointment: Appointment;
  }>(selected ? `/appointments/${selected.appointmentId}` : null, fetcher);

  const transactions = data?.transactions ?? [];
  const appointment = appointmentData?.appointment ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect all Stripe payment records, payment statuses, and linked appointment details.
            Search by transaction, checkout session, or payment intent ID.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => mutate()}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-navy-100 bg-white p-4 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="admin-tx-search">Search</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="admin-tx-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Transaction ID, Stripe session, or PaymentIntent"
              className="pl-9"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-tx-status">Payment status</Label>
          <Select
            id="admin-tx-status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load transactions"
          description={extractErrorMessage(error)}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions match these filters"
          description="Try another search term or payment status. Transactions appear when patients start checkout or payments settle."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setStatusFilter("");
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
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-extrabold text-navy-900">
                        {formatCurrency(transaction.amount, transaction.currency)}
                      </p>
                      <StatusBadge status={transaction.paymentStatus} />
                      {transaction.paymentMethod && (
                        <span className="text-xs capitalize text-slate-500">
                          {transaction.paymentMethod.replace(/_/g, " ")}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDateTime(transaction.createdAt)} ·{" "}
                      <span className="font-mono">{transaction.id.slice(-10).toUpperCase()}</span>
                    </p>
                    <p className="mt-0.5 break-all font-mono text-[11px] text-slate-400">
                      {transaction.stripePaymentIntentId ??
                        transaction.stripeSessionId ??
                        "No Stripe reference yet"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {transaction.receiptUrl && (
                      <Button asChild variant="ghost" size="sm">
                        <a
                          href={transaction.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Stripe receipt <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelected(transaction)}
                    >
                      <Receipt className="h-4 w-4" />
                      Details
                    </Button>
                  </div>
                </div>
              ))}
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
        <DialogContent className="max-w-2xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Transaction details</DialogTitle>
                <DialogDescription>
                  {formatDateTime(selected.createdAt)} ·{" "}
                  {formatCurrency(selected.amount, selected.currency)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div className="grid gap-3 rounded-2xl border border-navy-100 bg-navy-50/40 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Payment status
                    </p>
                    <div className="mt-1">
                      <StatusBadge status={selected.paymentStatus} />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Payment method
                    </p>
                    <p className="mt-1 capitalize text-navy-900">
                      {selected.paymentMethod?.replace(/_/g, " ") ?? "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Amount
                    </p>
                    <p className="mt-1 font-bold text-navy-900">
                      {formatCurrency(selected.amount, selected.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Currency
                    </p>
                    <p className="mt-1 text-navy-900">{selected.currency.toUpperCase()}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      References
                    </p>
                    <p className="mt-1 break-all font-mono text-[11px] text-slate-600">
                      Transaction: {selected.id}
                    </p>
                    <p className="mt-0.5 break-all font-mono text-[11px] text-slate-600">
                      Session: {selected.stripeSessionId ?? "—"}
                    </p>
                    <p className="mt-0.5 break-all font-mono text-[11px] text-slate-600">
                      PaymentIntent: {selected.stripePaymentIntentId ?? "—"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Linked appointment
                  </p>
                  {appointmentLoading ? (
                    <Skeleton className="mt-2 h-32 w-full" />
                  ) : appointment ? (
                    <div className="mt-2 space-y-3 rounded-2xl border border-navy-100 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-navy-900">
                            {appointment.patient?.name ?? "Patient"} → Dr.{" "}
                            {appointment.doctor?.fullName ?? "CareSync specialist"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {appointment.patient?.email ?? ""}
                            {appointment.patient?.phone
                              ? ` · ${appointment.patient.phone}`
                              : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <StatusBadge status={appointment.status} />
                          <StatusBadge status={appointment.paymentStatus} />
                        </div>
                      </div>
                      <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                        <span>
                          <strong className="text-navy-800">Schedule:</strong>{" "}
                          {formatDate(appointment.appointmentDate)} ·{" "}
                          {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                        </span>
                        <span>
                          <strong className="text-navy-800">Mode:</strong>{" "}
                          {appointment.consultationMode}
                        </span>
                        {appointment.clinic && (
                          <span className="sm:col-span-2">
                            <strong className="text-navy-800">Clinic:</strong>{" "}
                            {appointment.clinic.name}, {appointment.clinic.address}
                          </span>
                        )}
                        <span>
                          <strong className="text-navy-800">Appointment ID:</strong>{" "}
                          <span className="font-mono text-[11px]">{appointment.id}</span>
                        </span>
                        <span>
                          <strong className="text-navy-800">Consultation fee:</strong>{" "}
                          {formatCurrency(appointment.consultationFee)}
                        </span>
                      </div>
                      {appointment.cancellationReason && (
                        <p className="rounded-xl border border-red-100 bg-red-50 p-2.5 text-xs text-red-800">
                          <strong>Cancellation reason:</strong> {appointment.cancellationReason}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 rounded-xl border border-navy-100 p-3 text-xs text-slate-500">
                      The linked appointment could not be loaded. It may no longer exist or is not
                      accessible.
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
                  onClick={() => void downloadReceipt(selected, appointment).catch(() => toast.error("Could not download the PDF receipt."))}
                >
                  <Download className="h-4 w-4" />
                  Download receipt
                </Button>
                <Button
                  variant="brand"
                  onClick={() => {
                    const opened = printReceipt(selected, appointment);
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
