"use client";

import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
} from "lucide-react";
import useSWR from "swr";
import type { OperatorAnalytics } from "@/types";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { OperatorVerificationBanner } from "@/components/dashboard/operator/verification-banner";
import { AppointmentStatusChart } from "@/components/dashboard/charts";
import { SectionHeading, StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { RatingStars } from "@/components/shared/rating-stars";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function OperatorOverview({ onTabChange }: { onTabChange: (tab: string) => void }) {
  const { data, error, isLoading, mutate } = useSWR<{ analytics: OperatorAnalytics }>(
    "/analytics/operator",
    fetcher,
  );
  const analytics = data?.analytics;
  const totals = analytics?.totals;

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Unable to load your dashboard"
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
      <div className="rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800 p-6 text-white sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint-300">
          Doctor workspace
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {analytics?.doctor ? `Welcome, Dr. ${analytics.doctor.fullName}` : "Welcome to CareSync"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">
          {analytics?.doctor
            ? `${analytics.doctor.specialization} · ${
                totals?.upcomingAppointments ?? 0
              } upcoming appointment${
                (totals?.upcomingAppointments ?? 0) === 1 ? "" : "s"
              } · ${formatCurrency(totals?.totalEarnings ?? 0)} total earnings`
            : "Create your doctor profile to start publishing availability and receiving appointments."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="mint" size="sm" onClick={() => onTabChange("schedule")}>
            <CalendarDays className="h-4 w-4" />
            Manage schedule
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-white/25 bg-white/10 text-white hover:bg-white/20"
            onClick={() => onTabChange("patients")}
          >
            <Users className="h-4 w-4" />
            Patient queue
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-white/25 bg-white/10 text-white hover:bg-white/20"
            onClick={() => onTabChange("profile")}
          >
            Doctor profile
          </Button>
        </div>
      </div>

      <OperatorVerificationBanner doctor={analytics?.doctor ?? null} loading={isLoading} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Upcoming visits"
          value={isLoading ? "—" : totals?.upcomingAppointments ?? 0}
          hint="Pending, confirmed, in progress"
          icon={CalendarDays}
          tone="brand"
        />
        <StatCard
          label="Completed"
          value={isLoading ? "—" : totals?.completedAppointments ?? 0}
          hint={`${totals?.totalAppointments ?? 0} total appointments`}
          icon={CheckCircle2}
          tone="mint"
        />
        <StatCard
          label="Unique patients"
          value={isLoading ? "—" : totals?.totalPatients ?? 0}
          hint="Patients you have consulted"
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Total earnings"
          value={isLoading ? "—" : formatCurrency(totals?.totalEarnings ?? 0)}
          hint="Paid consultations only"
          icon={DollarSign}
          tone="purple"
        />
        <StatCard
          label="Average rating"
          value={isLoading ? "—" : (analytics?.averageRating ?? 0).toFixed(1)}
          hint={`${analytics?.totalReviews ?? 0} review${(analytics?.totalReviews ?? 0) === 1 ? "" : "s"}`}
          icon={CheckCircle2}
          tone="warning"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-4">
          <SectionHeading
            title="Upcoming consultations"
            description="Your next scheduled patients. Open the patient queue to manage status and prescriptions."
            action={
              <Button variant="ghost" size="sm" onClick={() => onTabChange("patients")}>
                Patient queue <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : !analytics?.upcomingAppointments.length ? (
            <EmptyState
              icon={CalendarDays}
              title="No upcoming appointments"
              description="Publish available slots so verified patients can book a consultation with you."
              action={
                <Button variant="brand" onClick={() => onTabChange("schedule")}>
                  Manage schedule
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {analytics.upcomingAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="rounded-2xl border border-navy-100 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-navy-900">
                        {appointment.patientName ?? "Patient"}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-brand-600" />
                          {formatDate(appointment.appointmentDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-brand-600" />
                          {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                        </span>
                        <span>{appointment.consultationMode}</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={appointment.status} />
                      <StatusBadge status={appointment.paymentStatus} />
                      <span className="text-sm font-semibold text-navy-900">
                        {formatCurrency(appointment.consultationFee)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Availability & slots",
                text: "Create non-overlapping consultation slots and manage booked availability.",
                tab: "schedule",
              },
              {
                title: "Earnings & analytics",
                text: "Track monthly paid earnings, consultation trends, and refunded payments.",
                tab: "earnings",
              },
            ].map((item) => (
              <button
                key={item.tab}
                type="button"
                onClick={() => onTabChange(item.tab)}
                className="rounded-2xl border border-navy-100 bg-white p-4 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/40"
              >
                <p className="flex items-center justify-between text-sm font-bold text-navy-900">
                  {item.title} <ArrowRight className="h-4 w-4 text-brand-600" />
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.text}</p>
              </button>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          {analytics && <AppointmentStatusChart data={analytics.appointmentsByStatus} />}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="text-base">Recent patient reviews</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <a href="/profile">Account settings</a>
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-28 w-full" />
              ) : !analytics?.recentReviews.length ? (
                <p className="text-sm leading-relaxed text-slate-500">
                  No reviews yet. Patients can review you after a completed consultation.
                </p>
              ) : (
                <ul className="space-y-4">
                  {analytics.recentReviews.map((review) => (
                    <li key={review.id} className="flex items-start gap-3">
                      <Avatar name={review.patientName} image={review.patientImage} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-navy-900">
                            {review.patientName ?? "Patient"}
                          </p>
                          <RatingStars rating={review.rating} />
                        </div>
                        {review.comment && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            “{review.comment}”
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
