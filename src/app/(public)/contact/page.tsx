"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Headphones,
  Loader2,
  Send,
  TicketCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, Input, Label, Textarea } from "@/components/ui/field";
import { apiPost } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";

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

      <div className="max-w-3xl">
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

      </div>
    </div>
  );
}
