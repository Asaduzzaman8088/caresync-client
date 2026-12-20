import type { Metadata } from "next";
import Link from "next/link";
import {
  Award,
  Building2,
  CheckCircle2,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about CareSync's mission, clinical verification standards, healthcare advisory team, and partner medical centers.",
};

const ADVISORY_TEAM = [
  {
    name: "Dr. Elena Vance, MD",
    role: "Chief Medical Advisor · Internal Medicine",
    bio: "Leads clinical governance, specialist credentialing standards, and patient safety protocols across the CareSync network.",
  },
  {
    name: "Dr. Marcus Chen, MD, FACC",
    role: "Director of Telehealth Quality · Cardiology",
    bio: "Oversees virtual consultation workflows, digital prescription standards, and specialist triage accuracy.",
  },
  {
    name: "Dr. Priya Nair, MBBS, MPH",
    role: "Head of Patient Experience & Diagnostics",
    bio: "Designs accessible care pathways connecting patients with primary care, diagnostics, and follow-up specialists.",
  },
];

const CLINICAL_STANDARDS = [
  {
    icon: ShieldCheck,
    title: "Verified Medical Credentials",
    description:
      "Every specialist undergoes manual license and qualification review by CareSync administrators before appearing in search results.",
  },
  {
    icon: HeartPulse,
    title: "Transparent Pricing & Guaranteed Slots",
    description:
      "Consultation fees are displayed upfront in full, and atomic slot reservations prevent double-booking during checkout.",
  },
  {
    icon: Stethoscope,
    title: "Structured Digital Prescriptions",
    description:
      "Doctors issue clear, downloadable digital prescriptions and consultation notes directly to the patient's secure dashboard.",
  },
  {
    icon: Award,
    title: "Safety-First AI Triage",
    description:
      "Our AI Health Assistant provides educational department guidance and red-flag awareness without replacing licensed physicians.",
  },
];

const PARTNER_CENTERS = [
  {
    name: "CareSync Central Medical Plaza",
    focus: "Multi-specialty outpatient & telehealth hub",
    departments: "Cardiology, Internal Medicine, Neurology",
  },
  {
    name: "Harborview Diagnostic & Care Center",
    focus: "Preventive screening & specialist consultations",
    departments: "Dermatology, Pediatrics, Orthopedics",
  },
  {
    name: "Metro Specialist Clinic Network",
    focus: "In-person follow-up & coordinated referrals",
    departments: "General Medicine, Women's Health, ENT",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <section className="rounded-3xl border border-navy-100 bg-gradient-to-br from-navy-900 via-navy-800 to-brand-900 px-6 py-12 text-white shadow-soft sm:px-12 lg:py-16">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-200">
          <Users className="h-3.5 w-3.5" />
          About CareSync
        </span>
        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
          Connecting patients with verified specialist care, without the friction.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-100">
          CareSync was built to make specialist healthcare transparent, accessible, and reliable—combining
          real-time slot availability, verified physician credentials, secure payments, and structured
          digital records in one platform.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="brand" size="lg">
            <Link href="/doctors">Find a Specialist</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            <Link href="/contact">Contact Our Team</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Our Vision</p>
            <h2 className="text-2xl font-bold text-navy-900">
              A healthcare ecosystem where every consultation starts with clarity.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Patients should never have to guess whether a specialist is verified, what a visit will cost,
              or whether their appointment slot is truly confirmed. We envision seamless coordination
              between patients, specialists, and partner clinics.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-mint-700">Our Mission</p>
            <h2 className="text-2xl font-bold text-navy-900">
              Empowering patients and clinicians with trustworthy digital infrastructure.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              From AI-assisted symptom guidance that points patients toward the right medical department
              to atomic slot locking and digital prescriptions, CareSync streamlines every step of
              outpatient and telehealth care.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Core Standards</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Clinical &amp; Platform Safeguards
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CLINICAL_STANDARDS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="h-full">
                <CardContent className="flex h-full flex-col gap-3 p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-navy-900">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{item.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
              Healthcare Advisory Team (Illustrative)
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Guided by Clinical Experience
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Representative advisory profiles for CareSync demonstration.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {ADVISORY_TEAM.map((member) => (
            <Card key={member.name} className="h-full">
              <CardContent className="flex h-full flex-col gap-3 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-sm font-bold text-white">
                  {member.name
                    .split(" ")
                    .slice(1, 3)
                    .map((part) => part[0])
                    .join("")}
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy-900">{member.name}</h3>
                  <p className="text-xs font-semibold text-brand-700">{member.role}</p>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">{member.bio}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-mint-700">
              Partner Medical Centers
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Coordinated Care Locations
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/clinics">Explore All Clinics</Link>
          </Button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {PARTNER_CENTERS.map((center) => (
            <Card key={center.name} className="h-full">
              <CardContent className="flex h-full flex-col gap-3 p-6">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-mint-50 px-3 py-1 text-xs font-semibold text-mint-700">
                  <Building2 className="h-3.5 w-3.5" />
                  Partner Center
                </span>
                <h3 className="text-base font-bold text-navy-900">{center.name}</h3>
                <p className="text-sm text-slate-600">{center.focus}</p>
                <p className="mt-auto flex items-center gap-1.5 text-xs font-medium text-navy-700">
                  <CheckCircle2 className="h-3.5 w-3.5 text-mint-600" />
                  {center.departments}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
