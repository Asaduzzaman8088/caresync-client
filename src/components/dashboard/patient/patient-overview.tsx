"use client";

import Link from "next/link";
import useSWR from "swr";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Heart,
  MapPin,
  Plus,
  Receipt,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { fetcher } from "@/lib/hooks";
import {
  formatCurrency,
  formatDate,
  formatTime,
  humanizeStatus,
} from "@/lib/utils";
import type {
  AppointmentListResult,
  Doctor,
  PrescriptionListResult,
  TransactionListResult,
} from "@/types";
import { StatCard, SectionHeading } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";

function isUpcoming(appointmentDate: string, status: string) {
  return (
    ["Pending", "Confirmed", "In-Progress"].includes(status) &&
    new Date(appointmentDate).getTime() >= Date.now() - 60 * 60 * 1000
  );
}

export function PatientOverview({ onTabChange }: { onTabChange: (tab: string) => void }) {
  const { user } = useAuth();
  const { data: appointmentData, isLoading: appointmentsLoading } =
    useSWR<AppointmentListResult>("/appointments/my?pageSize=100", fetcher);
  const { data: transactionData, isLoading: transactionsLoading } =
    useSWR<TransactionListResult>("/payments/history?pageSize=100", fetcher);
  const { data: prescriptionData } = useSWR<PrescriptionListResult>(
    "/prescriptions?pageSize=3",
    fetcher,
  );
  const { data: wishlistData } = useSWR<{ doctors: Doctor[]; doctorIds: string[] }>(
    "/wishlist",
    fetcher,
  );

  const appointments = appointmentData?.appointments ?? [];
  const transactions = transactionData?.transactions ?? [];
  const prescriptions = prescriptionData?.prescriptions ?? [];

  const upcoming = appointments
    .filter((item) => isUpcoming(item.appointmentDate, item.status))
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime());
  const nextAppointment = upcoming[0];
  const completedCount = appointments.filter((item) => item.status === "Completed").length;
  const totalPaid = transactions
    .filter((item) => item.paymentStatus === "Paid")
    .reduce((sum, item) => sum + item.amount, 0);
  const pendingPayment = upcoming.filter(
    (item) => item.status === "Pending" && item.paymentStatus === "Pending",
  ).length;
  const firstName = user?.name.split(" ")[0] ?? "there";
  const loading = appointmentsLoading || transactionsLoading;

  const quickLinks = [
    {
      label: "Find a specialist",
      description: "Browse verified doctors and available slots.",
      href: "/doctors",
      icon: Stethoscope,
    },
    {
      label: "AI Health Assistant",
      description: "Get cautious guidance on symptoms and departments.",
      href: "/ai-assistant",
      icon: Bot,
    },
    {
      label: "Saved specialists",
      description: "Return to doctors you bookmarked.",
      tab: "saved",
      icon: Heart,
    },
    {
      label: "Prescriptions",
      description: "Download or print your digital prescriptions.",
      tab: "prescriptions",
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800 p-6 text-white sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint-300">
            Patient overview
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/70">
            {nextAppointment
              ? `Your next consultation is with Dr. ${nextAppointment.doctor?.fullName ?? "your doctor"} on ${formatDate(nextAppointment.appointmentDate)} at ${formatTime(nextAppointment.startTime)}.`
              : "You have no upcoming consultations. Find a verified specialist whenever you are ready."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button asChild variant="mint">
            <Link href="/doctors">
              <Plus className="h-4 w-4" />
              Book a consultation
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            <Link href="/ai-assistant">
              <Bot className="h-4 w-4" />
              Ask AI guide
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Upcoming visits"
          value={loading ? "—" : upcoming.length}
          hint={pendingPayment > 0 ? `${pendingPayment} awaiting payment` : "Confirmed & pending"}
          icon={CalendarDays}
          tone="brand"
        />
        <StatCard
          label="Completed visits"
          value={loading ? "—" : completedCount}
          hint="Past consultations"
          icon={CheckCircle2}
          tone="mint"
        />
        <StatCard
          label="Total paid"
          value={loading ? "—" : formatCurrency(totalPaid)}
          hint="Verified paid transactions"
          icon={CreditCard}
          tone="navy"
        />
        <StatCard
          label="Saved specialists"
          value={wishlistData ? wishlistData.doctors.length : "—"}
          hint="Doctors in your wishlist"
          icon={Heart}
          tone="purple"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="space-y-4">
          <SectionHeading
            title="Next consultation"
            description="Your soonest upcoming appointment."
            action={
              <Button variant="ghost" size="sm" onClick={() => onTabChange("appointments")}>
                All appointments <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          {appointmentsLoading ? (
            <Skeleton className="h-52 w-full" />
          ) : nextAppointment ? (
            <Card className="overflow-hidden">
              <div className="border-b border-navy-100 bg-brand-50/60 px-5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <CalendarDays className="h-4 w-4 text-brand-600" />
                    {formatDate(nextAppointment.appointmentDate)}
                    <span className="text-slate-400">·</span>
                    {formatTime(nextAppointment.startTime)} – {formatTime(nextAppointment.endTime)}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={nextAppointment.status} />
                    <StatusBadge status={nextAppointment.paymentStatus} />
                  </div>
                </div>
              </div>
              <CardContent className="space-y-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-bold text-navy-900">
                      Dr. {nextAppointment.doctor?.fullName ?? "CareSync specialist"}
                    </p>
                    <p className="text-sm text-brand-700">
                      {nextAppointment.doctor?.specialization ?? "Specialist"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-brand-600" />
                        {nextAppointment.consultationMode} consultation
                      </span>
                      {nextAppointment.clinic && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-brand-600" />
                          {nextAppointment.clinic.name}, {nextAppointment.clinic.address}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                      Consultation fee
                    </p>
                    <p className="text-xl font-extrabold text-navy-900">
                      {formatCurrency(nextAppointment.consultationFee)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {nextAppointment.status === "Pending" &&
                    nextAppointment.paymentStatus === "Pending" && (
                      <Button variant="brand" size="sm" onClick={() => onTabChange("appointments")}>
                        <CreditCard className="h-4 w-4" />
                        Complete payment
                      </Button>
                    )}
                  <Button variant="outline" size="sm" onClick={() => onTabChange("appointments")}>
                    Manage appointment
                  </Button>
                  {nextAppointment.doctor && (
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/doctors/${nextAppointment.doctor.id}`}>View doctor</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="No upcoming consultations"
              description="Browse verified specialists by department, fee, and rating to reserve your next appointment."
              action={
                <Button asChild variant="brand">
                  <Link href="/doctors">Find a specialist</Link>
                </Button>
              }
            />
          )}

          <SectionHeading
            title="Recent appointments"
            description="Your latest bookings and their current status."
            action={
              <Button variant="ghost" size="sm" onClick={() => onTabChange("appointments")}>
                View all <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          {appointmentsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : appointments.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No appointments yet"
              description="Once you book a consultation it will appear here with status and payment details."
            />
          ) : (
            <div className="space-y-3">
              {appointments.slice(0, 3).map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-navy-900">
                      Dr. {appointment.doctor?.fullName ?? "CareSync specialist"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDate(appointment.appointmentDate)} · {formatTime(appointment.startTime)} –{" "}
                      {formatTime(appointment.endTime)} · {appointment.consultationMode}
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
              ))}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {quickLinks.map((item) => {
                const Icon = item.icon;
                const inner = (
                  <>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-navy-900">{item.label}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                        {item.description}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </>
                );
                return item.href ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-navy-100 hover:bg-navy-50/60"
                  >
                    {inner}
                  </Link>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => item.tab && onTabChange(item.tab)}
                    className="flex w-full items-center gap-3 rounded-xl border border-transparent p-2.5 text-left transition-colors hover:border-navy-100 hover:bg-navy-50/60"
                  >
                    {inner}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="text-base">Recent prescriptions</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => onTabChange("prescriptions")}>
                View all
              </Button>
            </CardHeader>
            <CardContent>
              {prescriptions.length === 0 ? (
                <p className="text-sm leading-relaxed text-slate-500">
                  No prescriptions yet. After a completed consultation, your doctor can issue a
                  digital prescription that will appear here.
                </p>
              ) : (
                <ul className="space-y-3">
                  {prescriptions.map((prescription) => (
                    <li
                      key={prescription.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-navy-100 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {prescription.diagnosis}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Dr. {prescription.doctor?.fullName ?? "CareSync specialist"} ·{" "}
                          {formatDate(prescription.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTabChange("prescriptions")}
                        className="rounded-lg p-2 text-brand-700 hover:bg-brand-50"
                        aria-label="Open prescriptions"
                      >
                        <Receipt className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="rounded-2xl border border-mint-200 bg-mint-50/70 p-4 text-xs leading-relaxed text-mint-900">
            <p className="font-semibold">Care tip</p>
            <p className="mt-1">
              Keep your medical history and symptoms updated when booking, and review your
              prescription instructions after your consultation ({humanizeStatus("Completed")}{" "}
              visits only).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
