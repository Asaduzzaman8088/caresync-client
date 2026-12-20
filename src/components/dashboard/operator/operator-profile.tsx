"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR, { mutate as globalMutate } from "swr";
import {
  BadgeCheck,
  Building2,
  ExternalLink,
  Info,
  Loader2,
  Save,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { apiPatch, apiPost } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage } from "@/lib/utils";
import type { Clinic, Department, Doctor } from "@/types";
import { OperatorVerificationBanner } from "@/components/dashboard/operator/verification-banner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/field";

interface DoctorFormState {
  fullName: string;
  specialization: string;
  departmentId: string;
  qualifications: string;
  experience: string;
  consultationFee: string;
  licenseNumber: string;
  licenseDocument: string;
  bio: string;
  location: string;
  languages: string;
  clinicIds: string[];
  isActive: boolean;
}

function toForm(doctor: Doctor | null): DoctorFormState {
  return {
    fullName: doctor?.fullName ?? "",
    specialization: doctor?.specialization ?? "",
    departmentId: doctor?.departmentId ?? "",
    qualifications: (doctor?.qualifications ?? []).join(", "),
    experience: String(doctor?.experience ?? 0),
    consultationFee: String((doctor?.consultationFee ?? 0) / 100),
    licenseNumber: doctor?.licenseNumber ?? "",
    licenseDocument: doctor?.licenseDocument ?? "",
    bio: doctor?.bio ?? "",
    location: doctor?.location ?? "",
    languages: (doctor?.languages ?? []).join(", "),
    clinicIds: doctor?.clinicIds ?? [],
    isActive: doctor?.isActive ?? true,
  };
}

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function OperatorProfile() {
  const { doctor, setDoctor } = useAuth();
  const [form, setForm] = useState<DoctorFormState>(() => toForm(doctor));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: departmentData } = useSWR<{ departments: Department[] }>(
    "/departments",
    fetcher,
  );
  const { data: clinicData, isLoading: clinicsLoading } = useSWR<{ clinics: Clinic[] }>(
    "/clinics",
    fetcher,
  );

  const departments = departmentData?.departments ?? [];
  const clinics = clinicData?.clinics ?? [];
  const isNew = !doctor;

  function toggleClinic(clinicId: string) {
    setForm((previous) => ({
      ...previous,
      clinicIds: previous.clinicIds.includes(clinicId)
        ? previous.clinicIds.filter((id) => id !== clinicId)
        : [...previous.clinicIds, clinicId],
    }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (form.fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (form.specialization.trim().length < 2) {
      setError("Specialization must be at least 2 characters.");
      return;
    }
    const experience = Number(form.experience || 0);
    if (!Number.isInteger(experience) || experience < 0 || experience > 70) {
      setError("Experience must be a whole number between 0 and 70 years.");
      return;
    }
    const fee = Number(form.consultationFee);
    if (!Number.isFinite(fee) || fee < 0 || fee > 100_000) {
      setError("Enter a valid consultation fee between 0 and 100,000 USD.");
      return;
    }
    const documentUrl = form.licenseDocument.trim();
    if (documentUrl) {
      try {
        const parsed = new URL(documentUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        setError("License document must be a valid http(s) URL.");
        return;
      }
    }

    const payload = {
      fullName: form.fullName.trim(),
      specialization: form.specialization.trim(),
      departmentId: form.departmentId || null,
      qualifications: splitList(form.qualifications),
      experience,
      consultationFee: Math.round(fee * 100),
      licenseNumber: form.licenseNumber.trim() || null,
      licenseDocument: documentUrl || null,
      bio: form.bio.trim() || null,
      location: form.location.trim() || null,
      languages: splitList(form.languages),
      clinicIds: form.clinicIds,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      const response = isNew
        ? await apiPost<{ doctor: Doctor }>("/doctors", payload)
        : await apiPatch<{ doctor: Doctor }>("/doctors/me", payload);
      const nextDoctor = response.doctor;
      setDoctor(nextDoctor);
      setForm(toForm(nextDoctor));
      await globalMutate(
        (key) =>
          typeof key === "string" &&
          (key.startsWith("/analytics") ||
            key.startsWith("/slots") ||
            key.startsWith("/doctors")),
        undefined,
        { revalidate: true },
      );
      if (isNew) {
        toast.success("Doctor profile created and submitted for admin verification.");
      } else if (
        nextDoctor.verificationStatus === "Pending" &&
        doctor?.verificationStatus !== "Pending"
      ) {
        toast.success(
          "Profile updated. Your license changes were submitted for re-verification.",
        );
      } else {
        toast.success("Doctor profile updated.");
      }
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            Doctor profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isNew
              ? "Complete your professional profile to apply for listing in the public doctor directory."
              : "Manage the professional details patients see and the clinics where you practice."}
          </p>
        </div>
        {doctor && (
          <Button asChild variant="outline" size="sm">
            <Link href="/profile">Account &amp; security settings</Link>
          </Button>
        )}
      </div>

      <OperatorVerificationBanner doctor={doctor} />

      {doctor && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-navy-100 bg-white p-4 text-sm">
          <span className="inline-flex items-center gap-2 font-semibold text-navy-900">
            <BadgeCheck className="h-4 w-4 text-brand-600" />
            {doctor.verificationStatus}
          </span>
          <span className="text-slate-600">
            Rating: <strong className="text-navy-900">{doctor.rating.toFixed(2)}</strong> from{" "}
            {doctor.totalReviews} review{doctor.totalReviews === 1 ? "" : "s"}
          </span>
          {doctor.department && (
            <span className="text-slate-600">
              Department: <strong className="text-navy-900">{doctor.department.name}</strong>
            </span>
          )}
          {doctor.licenseDocument && (
            <a
              href={doctor.licenseDocument}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
            >
              View submitted license document <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Stethoscope className="h-5 w-5" />
              </span>
              <div>
                <CardTitle>Professional details</CardTitle>
                <CardDescription>
                  Patients use these details to find and evaluate your care.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="doctor-full-name">Full name *</Label>
              <Input
                id="doctor-full-name"
                value={form.fullName}
                onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                placeholder="Dr. Jane Doe"
                required
                minLength={2}
                maxLength={150}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-specialization">Specialization *</Label>
              <Input
                id="doctor-specialization"
                value={form.specialization}
                onChange={(event) =>
                  setForm({ ...form, specialization: event.target.value })
                }
                placeholder="e.g. Interventional Cardiologist"
                required
                minLength={2}
                maxLength={150}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-department">Department</Label>
              <Select
                id="doctor-department"
                value={form.departmentId}
                onChange={(event) =>
                  setForm({ ...form, departmentId: event.target.value })
                }
              >
                <option value="">No department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-location">Location</Label>
              <Input
                id="doctor-location"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
                placeholder="City, country or region"
                maxLength={150}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-experience">Experience (years) *</Label>
              <Input
                id="doctor-experience"
                type="number"
                min={0}
                max={70}
                step={1}
                value={form.experience}
                onChange={(event) =>
                  setForm({ ...form, experience: event.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-fee">Consultation fee (USD) *</Label>
              <Input
                id="doctor-fee"
                type="number"
                min={0}
                step="0.01"
                value={form.consultationFee}
                onChange={(event) =>
                  setForm({ ...form, consultationFee: event.target.value })
                }
                required
              />
              <p className="text-xs text-slate-500">
                Used as the default fee when you create schedule slots.
              </p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="doctor-qualifications">Qualifications</Label>
              <Input
                id="doctor-qualifications"
                value={form.qualifications}
                onChange={(event) =>
                  setForm({ ...form, qualifications: event.target.value })
                }
                placeholder="MBBS, MD (Cardiology), Fellowship in Interventional Cardiology"
              />
              <p className="text-xs text-slate-500">Separate each qualification with a comma.</p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="doctor-languages">Languages</Label>
              <Input
                id="doctor-languages"
                value={form.languages}
                onChange={(event) => setForm({ ...form, languages: event.target.value })}
                placeholder="English, Spanish, Arabic"
              />
              <p className="text-xs text-slate-500">Separate each language with a comma.</p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="doctor-bio">Professional bio</Label>
              <Textarea
                id="doctor-bio"
                rows={4}
                value={form.bio}
                onChange={(event) => setForm({ ...form, bio: event.target.value })}
                placeholder="Describe your clinical focus, approach to patient care, and experience."
                maxLength={3000}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>License &amp; verification</CardTitle>
              <CardDescription>
                An administrator reviews these details before your profile becomes public.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50/70 p-3 text-xs leading-relaxed text-navy-700">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <p>
                  Changing your license number or license document URL resets your verification
                  status to <strong>Pending</strong> until an administrator reviews the update.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="doctor-license-number">License number</Label>
                <Input
                  id="doctor-license-number"
                  value={form.licenseNumber}
                  onChange={(event) =>
                    setForm({ ...form, licenseNumber: event.target.value })
                  }
                  placeholder="e.g. MED-123456"
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doctor-license-document">License document URL</Label>
                <Input
                  id="doctor-license-document"
                  type="url"
                  value={form.licenseDocument}
                  onChange={(event) =>
                    setForm({ ...form, licenseDocument: event.target.value })
                  }
                  placeholder="https://example.com/license.pdf"
                />
                <p className="text-xs text-slate-500">
                  Publicly accessible link to your license certificate or credential document.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-50 text-mint-700">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle>Clinics &amp; visibility</CardTitle>
                  <CardDescription>
                    Select the clinics where in-person slots may be published.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {clinicsLoading ? (
                <p className="text-sm text-slate-500">Loading clinics...</p>
              ) : clinics.length === 0 ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                  No active clinics are available yet. Ask an administrator to add a clinic before
                  publishing in-person slots.
                </p>
              ) : (
                <div className="space-y-2">
                  <Label>Associated clinics</Label>
                  <div className="grid gap-2">
                    {clinics.map((clinic) => {
                      const checked = form.clinicIds.includes(clinic.id);
                      return (
                        <label
                          key={clinic.id}
                          htmlFor={`doctor-clinic-${clinic.id}`}
                          className="flex cursor-pointer items-start gap-3 rounded-xl border border-navy-100 p-3 text-sm transition-colors hover:bg-navy-50/50"
                        >
                          <input
                            id={`doctor-clinic-${clinic.id}`}
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleClinic(clinic.id)}
                            className="mt-0.5 h-4 w-4 rounded border-navy-300 accent-brand-600"
                          />
                          <span>
                            <span className="block font-semibold text-navy-900">
                              {clinic.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-500">
                              {clinic.address}
                              {clinic.location ? ` · ${clinic.location}` : ""}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <label
                htmlFor="doctor-is-active"
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-navy-100 p-3 text-sm"
              >
                <input
                  id="doctor-is-active"
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm({ ...form, isActive: event.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-navy-300 accent-brand-600"
                />
                <span>
                  <span className="block font-semibold text-navy-900">
                    Active for bookings
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                    When verified and active, patients can see your profile and book your available
                    slots. Unchecking hides you from the public directory.
                  </span>
                </span>
              </label>
            </CardContent>
          </Card>
        </div>

        <FieldError>{error}</FieldError>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="brand" disabled={saving} size="lg">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving
              ? "Saving..."
              : isNew
                ? "Create & submit for verification"
                : "Save doctor profile"}
          </Button>
          {doctor && (
            <Button asChild variant="outline">
              <Link href={`/doctors/${doctor.id}`}>View public profile</Link>
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
