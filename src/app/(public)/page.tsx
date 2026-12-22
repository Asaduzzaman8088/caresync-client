"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  Building2,
  CalendarCheck2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileHeart,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";
import { fetcher } from "@/lib/hooks";
import { departmentIcon } from "@/lib/icons";
import type { Clinic, Department, Doctor, DoctorListResult } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DoctorCard } from "@/components/shared/doctor-card";
import { RatingStars } from "@/components/shared/rating-stars";

const STEPS = [
  {
    icon: Search,
    title: "Find your specialist",
    description:
      "Search verified doctors by specialty, department, location, fee range, and patient rating.",
  },
  {
    icon: CalendarCheck2,
    title: "Reserve a time slot",
    description:
      "Choose an available online or in-person slot and share the symptoms you want addressed.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Complete checkout through Stripe. Your slot is held while payment is confirmed by webhook.",
  },
  {
    icon: FileHeart,
    title: "Consult and follow up",
    description:
      "Join your consultation, receive digital prescriptions, and keep your care history organized.",
  },
];

const TESTIMONIALS = [
  {
    name: "Maya R.",
    context: "Demo patient story",
    quote:
      "Booking a cardiology slot took less than a minute and the confirmation arrived right after checkout. Having the prescription in the same dashboard is so convenient.",
  },
  {
    name: "Daniel K.",
    context: "Demo patient story",
    quote:
      "The symptom guide helped me understand whether I should look for a general physician or a neurologist before I booked. It was clear about not being a diagnosis.",
  },
  {
    name: "Priya S.",
    context: "Demo patient story",
    quote:
      "I could compare specialists by experience, languages, and fee, then reschedule my week around one confirmed appointment. Very calm, uncluttered experience.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const { data: featuredData, isLoading: loadingDoctors } = useSWR<{ doctors: Doctor[] }>(
    "/doctors/featured?limit=6",
    fetcher,
  );
  const { data: departmentData } = useSWR<{ departments: Department[] }>("/departments", fetcher);
  const { data: clinicData } = useSWR<{ clinics: Clinic[] }>("/clinics", fetcher);
  const { data: doctorCountData } = useSWR<DoctorListResult>(
    "/doctors?page=1&pageSize=1",
    fetcher,
  );

  const featuredDoctors = featuredData?.doctors ?? [];
  const departments = departmentData?.departments ?? [];
  const clinics = clinicData?.clinics ?? [];
  const totalDoctors = doctorCountData?.pagination.total ?? 0;

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (department) params.set("department", department);
    router.push(`/doctors${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-brand-50/70 via-white to-white">
        <div className="absolute inset-0 bg-grid-soft opacity-70" aria-hidden />
        <div
          className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -right-24 top-32 h-80 w-80 rounded-full bg-mint-200/50 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-24 lg:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <Badge variant="mint" className="mb-5 gap-1.5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Verified specialists · Secure online booking
            </Badge>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
              Specialist care,{" "}
              <span className="bg-gradient-to-r from-brand-600 to-mint-500 bg-clip-text text-transparent">
                synced
              </span>{" "}
              around your life.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Find verified doctors, reserve a consultation slot, pay securely through Stripe,
              and keep prescriptions and appointment records in one calm, organized place.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-8 rounded-2xl border border-navy-100 bg-white p-3 shadow-soft sm:p-4"
              aria-label="Search for a doctor"
            >
              <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_auto]">
                <label className="relative block">
                  <span className="sr-only">Search by doctor name or specialty</span>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Name, specialty, city"
                    className="h-12 w-full rounded-xl border border-navy-200 bg-white pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </label>
                <label className="block">
                  <span className="sr-only">Choose a department</span>
                  <select
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    className="h-12 w-full rounded-xl border border-navy-200 bg-white px-3 text-sm text-navy-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  >
                    <option value="">All departments</option>
                    {departments.map((item) => (
                      <option key={item.id} value={item.slug}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <Button type="submit" variant="brand" size="lg" className="h-12">
                  <Search className="h-4 w-4" />
                  Search doctors
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Popular:</span>
                {departments.slice(0, 5).map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => router.push(`/doctors?department=${dept.slug}`)}
                    className="rounded-full border border-navy-100 bg-navy-50/60 px-2.5 py-1 text-xs font-medium text-navy-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {dept.name}
                  </button>
                ))}
              </div>
            </form>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-mint-600" />
                Verified doctor profiles
              </span>
              <span className="inline-flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-mint-600" />
                Stripe-secured checkout
              </span>
              <span className="inline-flex items-center gap-2">
                <FileHeart className="h-4 w-4 text-mint-600" />
                Digital prescriptions
              </span>
            </div>
          </motion.div>

          {/* Animated healthcare visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="relative mx-auto w-full max-w-lg"
            aria-label="Illustration of a CareSync appointment dashboard"
          >
            <div className="absolute inset-6 rounded-[2.5rem] bg-gradient-to-br from-brand-400/25 via-mint-300/30 to-navy-300/20 blur-2xl" aria-hidden />
            <div className="relative rounded-[2rem] border border-white/70 bg-white/80 p-5 shadow-soft backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between rounded-2xl border border-navy-100 bg-white p-4">
                <div className="flex items-center gap-3">
                  <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white">
                    <HeartPulse className="h-5 w-5" />
                    <span className="absolute inset-0 -z-10 rounded-xl bg-brand-400/50 pulse-ring" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Next appointment</p>
                    <p className="text-sm font-semibold text-navy-900">Cardiology consultation</p>
                  </div>
                </div>
                <Badge variant="mint">Confirmed</Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/70">Care plan</span>
                    <CalendarDays className="h-4 w-4 text-mint-300" />
                  </div>
                  <p className="mt-3 text-sm font-semibold">Dr. Ayesha Rahman (Demo)</p>
                  <p className="mt-1 text-xs text-white/70">Today · 10:30 AM</p>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-medium">
                      <Video className="mr-1 inline h-3 w-3" />
                      Online visit
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-navy-100 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Heart rhythm</span>
                    <Activity className="h-4 w-4 text-brand-600" />
                  </div>
                  <svg viewBox="0 0 180 60" className="mt-3 h-16 w-full" role="img" aria-label="Decorative heart rhythm line">
                    <path
                      d="M0 32 H35 L44 18 L54 46 L63 12 L73 38 H100 L109 24 L119 42 L128 20 L137 34 H180"
                      fill="none"
                      stroke="#11888a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p className="text-[10px] text-slate-400">Illustrative visualization</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-navy-100 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-navy-700 text-xs font-bold text-white">
                      AR
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-navy-900">Dr. Ayesha Rahman (Demo)</p>
                      <p className="text-[11px] text-slate-500">Cardiologist · 12 yrs experience</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800">
                    <RatingStars rating={4.9} /> 4.9
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-mint-50 px-3 py-2 text-xs text-mint-800">
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="h-4 w-4" />
                    Verified by CareSync
                  </span>
                  <span className="font-semibold">$45.00</span>
                </div>
              </div>
            </div>

            <div className="animate-float absolute -left-4 top-24 hidden rounded-2xl border border-white bg-white/95 px-3 py-2.5 shadow-card sm:flex sm:items-center sm:gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint-100 text-mint-700">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-navy-900">Slot secured</p>
                <p className="text-[10px] text-slate-500">Payment confirmed</p>
              </div>
            </div>
            <div className="animate-float-slow absolute -right-3 bottom-16 hidden rounded-2xl border border-white bg-white/95 px-3 py-2.5 shadow-card sm:flex sm:items-center sm:gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-100 text-brand-700">
                <BrainCircuit className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-navy-900">AI symptom guide</p>
                <p className="text-[10px] text-slate-500">Suggests a department</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured doctors */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="brand" className="mb-3">
              Featured verified doctors
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl dark:text-navy-50">
              Specialists ready to help
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-navy-300">
              Every profile below is approved by the CareSync admin team. Compare experience,
              languages, clinics, and consultation fees before you book.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/doctors">
              View all specialists
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loadingDoctors
            ? Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="rounded-2xl border border-navy-100 bg-white p-5">
                  <div className="flex gap-4">
                    <Skeleton className="h-14 w-14 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="mt-5 h-3 w-full" />
                  <Skeleton className="mt-2 h-3 w-4/5" />
                  <Skeleton className="mt-5 h-10 w-full" />
                </div>
              ))
            : featuredDoctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
        </div>
        {!loadingDoctors && featuredDoctors.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center">
            <Stethoscope className="mx-auto h-8 w-8 text-brand-500" />
            <h3 className="mt-3 font-semibold text-navy-900">No verified doctors yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Once an administrator approves doctor applications, verified specialists will appear here.
            </p>
            <Button asChild variant="brand" className="mt-5">
              <Link href="/register?role=operator">Apply as a doctor</Link>
            </Button>
          </div>
        )}
      </section>

      {/* Departments */}
      <section className="border-y border-navy-100 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="mint" className="mb-3">
                Browse by department
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
                Care organized around your needs
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Choose a department to see specialists who focus on that area of care.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/clinics">
                Explore clinics &amp; departments
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {departments.slice(0, 8).map((dept) => {
              const Icon = departmentIcon(dept.slug, dept.name);
              return (
                <Link
                  key={dept.id}
                  href={`/doctors?department=${dept.slug}`}
                  className="group rounded-2xl border border-navy-100 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-navy-900">{dept.name}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {dept.description || "Find verified specialists in this department."}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                    Find doctors <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
            {departments.length === 0 &&
              Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-40 w-full" />
              ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="text-center">
          <Badge variant="brand" className="mb-3">
            How CareSync works
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Four simple steps from search to follow-up
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            A clear booking journey with server-verified availability, secure payments, and
            records you can return to whenever you need them.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: index * 0.07 }}
                className="relative rounded-2xl border border-navy-100 bg-white p-6 shadow-[0_10px_35px_-28px_rgba(7,36,56,0.28)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-4xl font-black text-navy-100">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-base font-bold text-navy-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </motion.div>
            );
          })}
        </div>
        <div className="mt-8 flex justify-center">
          <Button asChild variant="brand" size="lg">
            <Link href="/how-it-works">
              See the full booking journey
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Trust metrics */}
      <section className="bg-navy-900 py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge className="mb-3 border-white/15 bg-white/10 text-mint-200">
                Live directory snapshot
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Built for trustworthy care coordination
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-white/65">
              Directory numbers below come from the live CareSync API. Capability highlights describe
              the platform workflow rather than clinical outcomes.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: totalDoctors.toString(), label: "Verified specialists listed", icon: BadgeCheck },
              { value: departments.length.toString(), label: "Active care departments", icon: ClipboardList },
              { value: clinics.length.toString(), label: "Partner clinics", icon: Building2 },
              { value: "4-step", label: "Search to confirmed booking", icon: CalendarDays },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                  <Icon className="h-5 w-5 text-mint-300" />
                  <p className="mt-4 text-3xl font-extrabold tracking-tight">{metric.value}</p>
                  <p className="mt-1 text-sm text-white/65">{metric.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials (labeled demo) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="warning" className="mb-3">
              Demonstration testimonials
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              What a calmer care journey feels like
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              These sample stories illustrate the intended patient experience. They are
              demonstration content until verified patient testimonials are published.
            </p>
          </div>
        </div>
        <div className="mt-8 space-y-4" aria-label="Patient feedback carousel">
          {[TESTIMONIALS[testimonialIndex]].map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex min-h-52 flex-col rounded-2xl border border-navy-100 bg-white p-6 shadow-[0_10px_35px_-28px_rgba(7,36,56,0.28)]"
              aria-live="polite"
            >
              <RatingStars rating={5} size="md" />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-navy-100 pt-4">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                  {testimonial.name.slice(0, 1)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy-900">{testimonial.name}</p>
                  <p className="text-xs text-slate-500">{testimonial.context}</p>
                </div>
              </figcaption>
            </figure>
          ))}
          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" size="sm" aria-label="Previous testimonial" onClick={() => setTestimonialIndex((index) => (index + TESTIMONIALS.length - 1) % TESTIMONIALS.length)}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="text-sm text-slate-600">{testimonialIndex + 1} / {TESTIMONIALS.length}</span>
            <Button variant="outline" size="sm" aria-label="Next testimonial" onClick={() => setTestimonialIndex((index) => (index + 1) % TESTIMONIALS.length)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </section>

      {/* Featured clinics */}
      <section className="border-y border-navy-100 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="brand" className="mb-3">
                Featured clinics
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
                Care locations in the network
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                Visit a partner clinic in person or choose an online slot with the same specialist.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/clinics">
                View all clinics
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {clinics.slice(0, 3).map((clinic, index) => (
              <article
                key={clinic.id}
                className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-[0_10px_35px_-28px_rgba(7,36,56,0.28)]"
              >
                <div
                  className={`relative h-36 overflow-hidden ${
                    index % 3 === 0
                      ? "bg-gradient-to-br from-navy-800 to-brand-600"
                      : index % 3 === 1
                        ? "bg-gradient-to-br from-brand-600 to-mint-500"
                        : "bg-gradient-to-br from-navy-900 to-navy-600"
                  }`}
                >
                  {clinic.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={clinic.image}
                      alt={clinic.name}
                      className="h-full w-full object-cover opacity-80"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Building2 className="h-12 w-12 text-white/70" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-navy-900">{clinic.name}</h3>
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                    {clinic.address}
                    {clinic.location ? ` · ${clinic.location}` : ""}
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {clinic.description || "A CareSync partner clinic offering coordinated specialist visits."}
                  </p>
                </div>
              </article>
            ))}
            {clinics.length === 0 &&
              Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-64 w-full" />
              ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800 px-6 py-12 text-white shadow-soft sm:px-12">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-400/20 blur-3xl" aria-hidden />
          <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-mint-400/20 blur-3xl" aria-hidden />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <Badge className="mb-4 border-white/15 bg-white/10 text-mint-200">
                <Sparkles className="h-3.5 w-3.5" />
                Start your care journey
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to book your next consultation?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
                Browse verified specialists, check real-time availability, and reserve your slot
                with secure Stripe checkout. If you are a doctor, apply and get verified by our team.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild variant="mint" size="lg">
                  <Link href="/doctors">
                    Find a specialist
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  className="border border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  <Link href="/ai-assistant">Ask the AI health guide</Link>
                </Button>
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur">
              <p className="text-sm font-semibold">Are you a doctor?</p>
              <p className="mt-2 text-xs leading-relaxed text-white/70">
                Create an operator account, submit your credentials, and set your availability once
                an administrator approves your profile.
              </p>
              <Button asChild variant="outline" className="mt-4 w-full border-white/25 bg-white text-navy-900 hover:bg-white/90">
                <Link href="/register?role=operator">Apply to join CareSync</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
