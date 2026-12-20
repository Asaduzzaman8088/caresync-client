"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileHeart,
  HelpCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserPlus,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const PATIENT_STEPS = [
  {
    icon: Search,
    title: "Search verified specialists",
    description:
      "Filter by department, location, consultation fee, and rating. Every public doctor profile has been reviewed and approved by a CareSync administrator.",
  },
  {
    icon: CalendarCheck2,
    title: "Pick a real-time slot",
    description:
      "Choose a date and time that is actually available. The server atomically reserves the slot and prevents another patient from booking the same time.",
  },
  {
    icon: CreditCard,
    title: "Complete secure checkout",
    description:
      "For paid consultations you are redirected to Stripe Checkout. The appointment is only confirmed after a verified Stripe webhook or server-side session check reports payment success.",
  },
  {
    icon: Video,
    title: "Attend your consultation",
    description:
      "Join online or attend the partner clinic in person. Your assigned doctor can start the consultation, record notes, and mark it completed.",
  },
  {
    icon: FileHeart,
    title: "Review prescriptions and records",
    description:
      "After the consultation, your digital prescription and payment receipt are available from your patient dashboard. You can also leave a review of your completed visit.",
  },
];

const DOCTOR_STEPS = [
  {
    icon: UserPlus,
    title: "Register as a doctor / operator",
    description:
      "Create an account with the doctor role, then complete your professional profile with specialization, qualifications, license details, fees, and clinics.",
  },
  {
    icon: BadgeCheck,
    title: "Await admin verification",
    description:
      "Doctor profiles stay in Pending status until an administrator inspects your submitted license details and approves your application.",
  },
  {
    icon: ClipboardList,
    title: "Publish availability",
    description:
      "Create non-overlapping consultation slots with a date, start time, end time, fee, and mode. Edit or remove only slots that are not already booked.",
  },
  {
    icon: CreditCard,
    title: "Run consultations and prescriptions",
    description:
      "See your assigned patient queue with symptoms and medical history, update attendance and consultation status, and issue digital prescriptions for completed visits.",
  },
];

const FAQS = [
  {
    question: "What happens if I do not complete payment?",
    answer:
      "Your slot is held for a short reservation window. If checkout is abandoned, the reservation expires automatically and the slot is released for other patients. Expired Stripe sessions also cancel the pending appointment.",
  },
  {
    question: "How do I know my payment was confirmed?",
    answer:
      "Only a verified Stripe webhook or a server-side Stripe session check can confirm payment. The success page in your browser is never trusted as proof by itself; it asks the CareSync server for the verified status.",
  },
  {
    question: "Can two patients book the same time slot?",
    answer:
      "No. CareSync reserves slots with atomic MongoDB operations and enforces a unique partial index on active appointments, returning a clean unavailable response if two people try to book at the same moment.",
  },
  {
    question: "Can I cancel an appointment?",
    answer:
      "Yes. Patients can cancel pending or confirmed appointments from their dashboard. Cancellation updates the appointment, releases the slot, and initiates an authorized refund when the appointment was paid.",
  },
  {
    question: "Is the AI assistant a diagnosis?",
    answer:
      "No. The AI Health Assistant provides general health information, suggests relevant departments, and flags emergency warning signs. It never diagnoses conditions or prescribes medication, and it does not replace professional medical advice.",
  },
  {
    question: "Who can see my symptoms and medical history?",
    answer:
      "Only you, your assigned doctor for that appointment, and authorized administrators can access appointment records. The server enforces role and ownership checks on every request.",
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <section className="border-b border-navy-100 bg-gradient-to-b from-brand-50/70 to-white">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-20">
          <Badge variant="brand" className="mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            How CareSync works
          </Badge>
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl">
            A transparent path from first search to follow-up care
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            CareSync is built around reliable availability, verified doctors, secure Stripe
            payments, and one shared record of your consultation journey.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="brand" size="lg">
              <Link href="/doctors">
                Find a specialist <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/ai-assistant">
                <Sparkles className="h-4 w-4" />
                Try the AI health guide
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-mint-50 text-mint-700">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">For patients</h2>
            <p className="text-sm text-slate-600">Booking, payment, consultation, and follow-up.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {PATIENT_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="relative">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-black text-navy-100">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{step.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="border-y border-navy-100 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Stethoscope className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-navy-900">For doctors &amp; operators</h2>
              <p className="text-sm text-slate-600">Verification, schedule management, and patient consultations.</p>
            </div>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {DOCTOR_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="rounded-2xl border border-navy-100 bg-navy-50/40 p-5">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-900 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-black text-white drop-shadow-sm">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{step.description}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-7">
            <Button asChild variant="brand">
              <Link href="/register?role=operator">
                Apply as a doctor <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Badge variant="mint" className="mb-3">
              Booking &amp; payment safety
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">
              Designed to prevent double bookings and unverified payments
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Availability and payment state are enforced on the server, not in the browser.
              Reservations expire, webhooks are signature-verified and idempotent, and active
              appointments are protected by a database-level unique constraint.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {[
                "Atomic slot reservation with expiry and background cleanup",
                "Duplicate webhook events are recorded and ignored safely",
                "Refunds handled when payments arrive after cancellation",
                "Role-based access and ownership checks on every private record",
                "No browser alert, confirm, or prompt dialogs — accessible in-app flows",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-4 flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-brand-600" />
              <h2 className="text-xl font-bold text-navy-900">Frequently asked questions</h2>
            </div>
            <div className="space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-navy-100 bg-white p-4 open:shadow-card"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-navy-900">
                    {faq.question}
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-50 text-brand-700 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-gradient-to-br from-navy-900 to-brand-800 p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">Still have questions before booking?</h2>
            <p className="mt-2 max-w-xl text-sm text-white/70">
              Explore verified specialists or start a conversation with the AI Health Assistant
              for general guidance about which department may be appropriate.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="mint">
              <Link href="/doctors">Find Specialists</Link>
            </Button>
            <Button asChild variant="outline" className="border-white/25 bg-white text-navy-900 hover:bg-white/90">
              <Link href="/ai-assistant">AI Health Assistant</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
