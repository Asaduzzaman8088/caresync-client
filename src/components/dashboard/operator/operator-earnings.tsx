"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  Receipt,
  RefreshCw,
  Star,
} from "lucide-react";
import type { OperatorAnalytics, TransactionListResult } from "@/types";
import { buildQuery } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency, formatDateTime } from "@/lib/utils";
import {
  AppointmentStatusChart,
  RevenueTrendChart,
} from "@/components/dashboard/charts";
import { SectionHeading, StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function OperatorEarnings() {
  const [page, setPage] = useState(1);
  const { data, error, isLoading, mutate } = useSWR<{ analytics: OperatorAnalytics }>(
    "/analytics/operator",
    fetcher,
  );
  const {
    data: transactionData,
    error: transactionError,
    isLoading: transactionsLoading,
    mutate: mutateTransactions,
  } = useSWR<TransactionListResult>(
    `/payments/history${buildQuery({ page, pageSize: 8 })}`,
    fetcher,
  );

  const analytics = data?.analytics;
  const transactions = transactionData?.transactions ?? [];

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Unable to load earnings"
        description={extractErrorMessage(error)}
        action={
          <Button variant="brand" onClick={() => mutate()}>
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            Earnings &amp; analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Revenue from paid consultations over the last 12 months, appointment distribution, and
            recent payment transactions.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void mutate();
            void mutateTransactions();
          }}
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total earnings"
          value={isLoading ? "—" : formatCurrency(analytics?.totals.totalEarnings ?? 0)}
          hint="Paid consultations only"
          icon={DollarSign}
          tone="mint"
        />
        <StatCard
          label="Completed visits"
          value={isLoading ? "—" : analytics?.totals.completedAppointments ?? 0}
          hint={`${analytics?.totals.totalAppointments ?? 0} total appointments`}
          icon={CheckCircle2}
          tone="brand"
        />
        <StatCard
          label="Upcoming visits"
          value={isLoading ? "—" : analytics?.totals.upcomingAppointments ?? 0}
          hint="Future active appointments"
          icon={Receipt}
          tone="navy"
        />
        <StatCard
          label="Average rating"
          value={isLoading ? "—" : (analytics?.averageRating ?? 0).toFixed(2)}
          hint="Across verified reviews"
          icon={Star}
          tone="warning"
        />
        <StatCard
          label="Total reviews"
          value={isLoading ? "—" : analytics?.totalReviews ?? 0}
          hint="From completed patients"
          icon={Star}
          tone="purple"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : analytics ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <RevenueTrendChart
            data={analytics.earningsByMonth}
            description="Paid transactions for your consultations. Refunded payments are excluded."
          />
          <AppointmentStatusChart data={analytics.appointmentsByStatus} />
        </div>
      ) : null}

      <section className="space-y-4">
        <SectionHeading
          title="Recent payment transactions"
          description="Payments and refunds recorded for your consultations."
        />
        {transactionsLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : transactionError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Unable to load transactions"
            description={extractErrorMessage(transactionError)}
            action={
              <Button variant="brand" onClick={() => mutateTransactions()}>
                Try again
              </Button>
            }
          />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            description="Paid consultation transactions will appear here after patients complete checkout."
          />
        ) : (
          <>
            <Card>
              <CardContent className="divide-y divide-navy-100 p-0">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-navy-900">
                          {formatCurrency(transaction.amount, transaction.currency)}
                        </p>
                        <StatusBadge status={transaction.paymentStatus} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(transaction.createdAt)}
                        {transaction.paymentMethod
                          ? ` · ${transaction.paymentMethod.replace(/_/g, " ")}`
                          : ""}
                      </p>
                      <p className="mt-1 break-all font-mono text-[11px] text-slate-400">
                        {transaction.stripePaymentIntentId ?? transaction.stripeSessionId ?? transaction.id}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {transaction.receiptUrl && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={transaction.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Receipt <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}
                      <Button asChild variant="ghost" size="sm">
                        <a href={`/dashboard/operator?tab=patients`}>Patient queue</a>
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            {transactionData && (
              <Pagination pagination={transactionData.pagination} onPageChange={setPage} />
            )}
          </>
        )}
      </section>
    </div>
  );
}
