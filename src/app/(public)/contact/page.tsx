"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  Headphones,
  Loader2,
  MapPin,
  Phone,
  Send,
  TicketCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/field";
import { apiPost } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage } from "@/lib/utils";
import type { Clinic } from "@/types";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [clinicId, setClinicId] = useState("");
  const { data: clinicData } = useSWR<{ clinics: Clinic[] }>("/clinics", fetcher);
  const mapClinics = (clinicData?.clinics ?? []).filter((clinic) => clinic.coordinates);
  const selectedClinic = mapClinics.find((clinic) => clinic.id === clinicId) ?? mapClinics[0];
  const coordinates = selectedClinic?.coordinates?.coordinates;
  const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim();
  const mapUrl = coordinates ? `https://www.openstreetmap.org/export/embed.html?bbox=${coordinates[0] - 0.015}%2C${coordinates[1] - 0.01}%2C${coordinates[0] + 0.015}%2C${coordinates[1] + 0.01}&layer=mapnik&marker=${coordinates[1]}%2C${coordinates[0]}` : null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.subject.trim().length < 3) {
      setError("Please enter a subject for your inquiry.");
      return;
    }
    if (form.message.trim().length < 10) {
      setError("Please include at least 10 characters in your message.");
      return;
    }

    setSubmitting(true);
    setTicketId(null);
    try {
      const { reference } = await apiPost<{ reference: string }>("/support/tickets", form, {
        skipAuth: true,
        retry: false,
      });
      setTicketId(reference);
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success("Support ticket submitted.");
    } catch (error) {
      setError(extractErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          <Headphones className="h-3.5 w-3.5" />
          CareSync Support &amp; Inquiries
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
          Contact Our Care Coordination Team
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Need help with an appointment booking, payment receipt, or doctor verification? Send us a
          support ticket to the CareSync team.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">Medical Emergency Notice</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              CareSync is an appointment scheduling and telehealth coordination platform—not an
              emergency service. If you experience chest pain, severe shortness of breath, sudden
              weakness, or any life-threatening emergency, call your local emergency number (e.g.
              911 / 999) immediately.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Submit a Support Ticket</CardTitle>
            <CardDescription>
              Fill out the form below and receive a ticket reference immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {ticketId && (
              <div className="flex items-start gap-3 rounded-2xl border border-mint-200 bg-mint-50 p-4 text-sm text-mint-900">
                <TicketCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-700" />
                <div>
                  <p className="font-bold">Ticket {ticketId} received</p>
                  <p className="mt-0.5 text-xs">
                    Thank you for contacting CareSync. Please keep your ticket reference for follow-up.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Full Name</Label>
                  <Input
                    id="contact-name"
                    placeholder="e.g. Jordan Lee"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    maxLength={120}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email Address</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    maxLength={254}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-subject">Subject</Label>
                <Input
                  id="contact-subject"
                  placeholder="e.g. Appointment rescheduling or billing question"
                  value={form.subject}
                  onChange={(event) => setForm({ ...form, subject: event.target.value })}
                  maxLength={160}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Describe how our team can help you..."
                  value={form.message}
                  onChange={(event) => setForm({ ...form, message: event.target.value })}
                  maxLength={3000}
                  required
                />
              </div>

              <FieldError>{error}</FieldError>

              <Button type="submit" variant="brand" className="w-full sm:w-auto" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {submitting ? "Submitting…" : "Submit Support Ticket"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Phone className="h-5 w-5 text-brand-700" /> Support channels</CardTitle>
              <CardDescription>For appointment and billing inquiries, use the support ticket form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {supportPhone ? <a className="font-semibold text-brand-700" href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`}>{supportPhone}</a> : <p className="text-slate-600">Phone support is not currently published. Our support inbox is available through the form.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-brand-700" /> Care locations</CardTitle>
              <CardDescription>Explore the locations listed in the CareSync clinic directory.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedClinic && mapUrl ? <>
                <Label htmlFor="contact-clinic">Select a clinic</Label>
                <Select id="contact-clinic" value={selectedClinic.id} onChange={(event) => setClinicId(event.target.value)}>{mapClinics.map((clinic) => <option key={clinic.id} value={clinic.id}>{clinic.name}</option>)}</Select>
                <iframe title={`Map of ${selectedClinic.name}`} src={mapUrl} className="h-64 w-full rounded-xl border border-navy-100" loading="lazy" referrerPolicy="no-referrer" />
                <p className="text-sm text-slate-600">{selectedClinic.address}</p>
                {selectedClinic.name.includes("(Demo)") && <p className="text-xs text-slate-500">Illustrative location for assignment testing.</p>}
              </> : <p className="text-sm text-slate-600">A map will appear when clinic locations are available.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
