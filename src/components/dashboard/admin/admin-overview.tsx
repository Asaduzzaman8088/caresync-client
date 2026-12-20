"use client";

import useSWR from "swr";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  DollarSign,
  Receipt,
  RefreshCw,
  Stethoscope,
  Undo2,
  Users,
} from "lucide-react";
import type { AdminAnalytics } from "@/types";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency, formatDate, formatTime } from "@/lib/utils";
import {
  AppointmentStatusChart,
  RevenueTrendChart,
} from "@/components/dashboard/charts";
import { SectionHeading, StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminOverview({ onTabChange }: { onTabChange: (tab: string) => void }) {
  const { data, error, isLoading, mutate } = useSWR<{ analytics: AdminAnalytics }>(
    "/analytics/admin",
    fetcher,
  );
  const analytics = data?.analytics;
  const totals = analytics?.totals;
  const maxDepartmentCount = Math.max(
    1,
    ...(analytics?.popularDepartments.map((item) => item.appointmentCount) ?? [1]),
  );

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Unable to load platform analytics"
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
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800 p-6 text-white sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint-300">
            Administration
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Platform overview
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/70">
            Monitor users, doctor verification, appointment activity, and verified revenue across
            CareSync.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="mint" size="sm" onClick={() => onTabChange("doctors")}>
            <Stethoscope className="h-4 w-4" />
            Review doctors
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-white/25 bg-white/10 text-white hover:bg-white/20"
            onClick={() => mutate()}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {!isLoading && (totals?.pendingDoctors ?? 0) > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <p className="flex items-start gap-2 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>{totals?.pendingDoctors}</strong> doctor profile
              {(totals?.pendingDoctors ?? 0) === 1 ? " is" : "s are"} waiting for verification.
              Review license details to make them visible to patients.
            </span>
          </p>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 border-amber-300 bg-white"
            onClick={() => onTabChange("doctors")}
          >
            Review pending doctors <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={isLoading ? "—" : formatCurrency(totals?.totalRevenue ?? 0)}
          hint={`Refunded: ${formatCurrency(totals?.totalRefunded ?? 0)}`}
          icon={DollarSign}
          tone="mint"
        />
        <StatCard
          label="Total users"
          value={isLoading ? "—" : totals?.totalUsers ?? 0}
          hint="All registered accounts"
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Verified doctors"
          value={isLoading ? "—" : totals?.verifiedDoctors ?? 0}
          hint={`${totals?.pendingDoctors ?? 0} pending verification`}
          icon={Stethoscope}
          tone="navy"
        />
        <StatCard
          label="Total appointments"
          value={isLoading ? "—" : totals?.totalAppointments ?? 0}
          hint="All-time bookings"
          icon={CalendarDays}
          tone="purple"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Patients"
          value={isLoading ? "—" : totals?.patients ?? 0}
          hint="Users with patient role"
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Pending doctors"
          value={isLoading ? "—" : totals?.pendingDoctors ?? 0}
          hint="Awaiting license review"
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Completed visits"
          value={isLoading ? "—" : totals?.completedAppointments ?? 0}
          hint="Successfully completed appointments"
          icon={CheckCircle2}
          tone="mint"
        />
        <StatCard
          label="Cancelled & refunded"
          value={isLoading ? "—" : totals?.cancelledAppointments ?? 0}
          hint={`${formatCurrency(totals?.totalRefunded ?? 0)} refunded`}
          icon={Undo2}
          tone="danger"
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
            data={analytics.revenueByMonth}
            description="Paid transactions across all consultations; refunds excluded from revenue."
          />
          <AppointmentStatusChart data={analytics.appointmentsByStatus} />
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Popular departments</CardTitle>
              <p className="mt-1 text-xs text-slate-500">
                Departments with the highest appointment volume.
              </p>
            </div>
            <Building2 className="h-5 w-5 text-brand-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : !analytics?.popularDepartments.length ? (
              <p className="text-sm leading-relaxed text-slate-500">
                No department appointment data yet. Once patients book doctors assigned to
                departments, the most popular departments will appear here.
              </p>
            ) : (
              <ul className="space-y-4">
                {analytics.popularDepartments.map((department) => (
                  <li key={department.departmentId}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-navy-900">{department.name}</span>
                      <span className="text-xs text-slate-500">
                        {department.appointmentCount} appointment
                        {department.appointmentCount === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy-50">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-500"
                        style={{
                          width: `${Math.max(
                            6,
                            Math.round((department.appointmentCount / maxDepartmentCount) * 100),
                          )}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Top doctors</CardTitle>
              <p className="mt-1 text-xs text-slate-500">
                Ranked by completed consultations and completed consultation value.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onTabChange("doctors")}>
              All doctors
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : !analytics?.topDoctors.length ? (
              <p className="text-sm leading-relaxed text-slate-500">
                No completed appointments yet. Doctors will be ranked here as consultations are
                completed.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs text-slate-500">
                      <th className="pb-2 pr-3 font-medium">Doctor</th>
                      <th className="pb-2 pr-3 font-medium">Completed</th>
                      <th className="pb-2 pr-3 font-medium">Revenue</th>
                      <th className="pb-2 font-medium">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.topDoctors.map((doctor, index) => (
                      <tr key={doctor.doctorId} className="border-t border-navy-50">
                        <td className="py-2.5 pr-3">
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy-100 text-[10px] font-bold text-navy-700">
                              {index + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-navy-900">
                                Dr. {doctor.fullName}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {doctor.specialization}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-navy-900">
                          {doctor.completedAppointments}
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-navy-900">
                          {formatCurrency(doctor.revenue)}
                        </td>
                        <td className="py-2.5">
                          <span className="font-medium text-navy-900">
                            {doctor.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-slate-400"> ({doctor.totalReviews})</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <SectionHeading
          title="Recent appointments"
          description="The latest bookings created across the platform."
          action={
            <Button variant="ghost" size="sm" onClick={() => onTabChange("transactions")}>
              Transactions <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : !analytics?.recentAppointments.length ? (
          <EmptyState
            icon={CalendarDays}
            title="No appointments yet"
            description="New patient bookings will appear here as they are created."
          />
        ) : (
          <Card>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-navy-100 bg-navy-50/50 text-xs text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Patient</th>
                    <th className="px-4 py-3 font-medium">Doctor</th>
                    <th className="px-4 py-3 font-medium">Schedule</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 text-right font-medium">Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentAppointments.map((appointment) => (
                    <tr key={appointment.id} className="border-b border-navy-50 last:border-0">
                      <td className="px-4 py-3 font-medium text-navy-900">
                        {appointment.patientName ?? "Patient"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {appointment.doctorName ? `Dr. ${appointment.doctorName}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatDate(appointment.appointmentDate)} ·{" "}
                        {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={appointment.status} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={appointment.paymentStatus} />
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-navy-900">
                        {formatCurrency(appointment.consultationFee)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="rounded-2xl border border-navy-100 bg-white p-5">
        <h2 className="text-sm font-bold text-navy-900">Manage platform</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { key: "doctors", label: "Doctors", icon: Stethoscope },
            { key: "users", label: "Users", icon: Users },
            { key: "departments", label: "Departments", icon: Building2 },
            { key: "clinics", label: "Clinics", icon: Building2 },
            { key: "transactions", label: "Transactions", icon: Receipt },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onTabChange(item.key)}
                className="flex items-center justify-between gap-2 rounded-xl border border-navy-100 px-3 py-2.5 text-sm font-medium text-navy-800 transition-colors hover:border-brand-200 hover:bg-brand-50/50"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="h-4 w-4 text-brand-600" />
                  {item.label}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
