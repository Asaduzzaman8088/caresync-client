"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiPatch, apiPost } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage } from "@/lib/utils";
import type { Clinic } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, Input, Label, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

interface ClinicForm {
  name: string;
  address: string;
  location: string;
  phone: string;
  description: string;
  image: string;
  latitude: string;
  longitude: string;
  isActive: boolean;
}

interface StatusTarget {
  clinic: Clinic;
  nextActive: boolean;
}

const EMPTY_FORM: ClinicForm = {
  name: "",
  address: "",
  location: "",
  phone: "",
  description: "",
  image: "",
  latitude: "",
  longitude: "",
  isActive: true,
};

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function AdminClinics() {
  const { data, error, isLoading, mutate } = useSWR<{ clinics: Clinic[] }>(
    "/clinics?includeInactive=true",
    fetcher,
  );
  const clinics = data?.clinics ?? [];

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Clinic | null>(null);
  const [form, setForm] = useState<ClinicForm>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [statusTarget, setStatusTarget] = useState<StatusTarget | null>(null);
  const [statusError, setStatusError] = useState("");
  const [statusSaving, setStatusSaving] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setFormOpen(true);
  }

  function openEdit(clinic: Clinic) {
    const coordinates = clinic.coordinates?.coordinates;
    setEditing(clinic);
    setForm({
      name: clinic.name,
      address: clinic.address,
      location: clinic.location ?? "",
      phone: clinic.phone ?? "",
      description: clinic.description ?? "",
      image: clinic.image ?? "",
      latitude: coordinates ? String(coordinates[1]) : "",
      longitude: coordinates ? String(coordinates[0]) : "",
      isActive: clinic.isActive,
    });
    setFormError("");
    setFormOpen(true);
  }

  function openStatusDialog(clinic: Clinic) {
    setStatusTarget({ clinic, nextActive: !clinic.isActive });
    setStatusError("");
  }

  async function handleSubmit() {
    const name = form.name.trim();
    const address = form.address.trim();
    const location = form.location.trim();
    const phone = form.phone.trim();
    const description = form.description.trim();
    const imageValue = form.image.trim();
    const latitudeValue = form.latitude.trim();
    const longitudeValue = form.longitude.trim();

    if (name.length < 2 || name.length > 150) {
      setFormError("Name must be between 2 and 150 characters.");
      return;
    }
    if (address.length < 3 || address.length > 300) {
      setFormError("Address must be between 3 and 300 characters.");
      return;
    }
    if (location.length > 150) {
      setFormError("Location must be 150 characters or fewer.");
      return;
    }
    if (phone.length > 30) {
      setFormError("Phone must be 30 characters or fewer.");
      return;
    }
    if (description.length > 2000) {
      setFormError("Description must be 2000 characters or fewer.");
      return;
    }
    if (imageValue && !isValidHttpUrl(imageValue)) {
      setFormError("Image URL must start with http:// or https://.");
      return;
    }

    const hasLatitude = latitudeValue.length > 0;
    const hasLongitude = longitudeValue.length > 0;
    if (hasLatitude !== hasLongitude) {
      setFormError("Provide both latitude and longitude, or neither.");
      return;
    }

    let latitude: number | undefined;
    let longitude: number | undefined;
    if (hasLatitude && hasLongitude) {
      latitude = Number(latitudeValue);
      longitude = Number(longitudeValue);
      if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        setFormError("Latitude must be a number between -90 and 90.");
        return;
      }
      if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        setFormError("Longitude must be a number between -180 and 180.");
        return;
      }
    }

    const payload: {
      name: string;
      address: string;
      location: string;
      phone: string;
      description: string;
      isActive: boolean;
      image?: string;
      latitude?: number;
      longitude?: number;
    } = {
      name,
      address,
      location,
      phone,
      description,
      isActive: form.isActive,
    };
    if (imageValue) payload.image = imageValue;
    if (latitude !== undefined && longitude !== undefined) {
      payload.latitude = latitude;
      payload.longitude = longitude;
    }

    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await apiPatch(`/clinics/${editing.id}`, payload);
        toast.success("Clinic updated.");
      } else {
        await apiPost("/clinics", payload);
        toast.success("Clinic created.");
      }
      setFormOpen(false);
      setEditing(null);
      await mutate();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus() {
    if (!statusTarget) return;
    setStatusSaving(true);
    setStatusError("");
    try {
      if (statusTarget.nextActive) {
        await apiPatch(`/clinics/${statusTarget.clinic.id}`, { isActive: true });
        toast.success(`${statusTarget.clinic.name} was reactivated.`);
      } else {
        await apiDelete(`/clinics/${statusTarget.clinic.id}`);
        toast.success(`${statusTarget.clinic.name} was deactivated.`);
      }
      setStatusTarget(null);
      await mutate();
    } catch (err) {
      const message = extractErrorMessage(err);
      setStatusError(message);
      toast.error(message);
    } finally {
      setStatusSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Clinics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage partner clinic locations that doctors attach to their profiles and slots.
            Deactivated clinics are hidden from public listings but remain on existing records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => mutate()}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button variant="brand" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add clinic
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-56 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load clinics"
          description={extractErrorMessage(error)}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : clinics.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No clinics yet"
          description="Add your first partner clinic so doctors can create consultation slots and patients can see where in-person visits take place."
          action={
            <Button variant="brand" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add clinic
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {clinics.map((clinic) => (
            <Card key={clinic.id} className={clinic.isActive ? "" : "opacity-80"}>
              <CardContent className="flex h-full flex-col p-5">
                <div className="flex items-start gap-3">
                  {clinic.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={clinic.image}
                      alt={`${clinic.name} clinic`}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-mint-50 text-mint-700">
                      <Building2 className="h-6 w-6" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-navy-900">{clinic.name}</p>
                      <Badge variant={clinic.isActive ? "mint" : "muted"}>
                        {clinic.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                      <span>{clinic.address}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {[clinic.location, clinic.phone].filter(Boolean).join(" · ") || "No location or phone"}
                    </p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-slate-600">
                  {clinic.description ?? "No description provided."}
                </p>
                {clinic.coordinates && (
                  <p className="mt-2 font-mono text-[11px] text-slate-400">
                    {clinic.coordinates.coordinates[1].toFixed(4)},{" "}
                    {clinic.coordinates.coordinates[0].toFixed(4)}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap justify-end gap-2 pt-4">
                  <Button variant="outline" size="sm" onClick={() => openEdit(clinic)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      clinic.isActive
                        ? "text-red-700 hover:border-red-200 hover:bg-red-50"
                        : "text-mint-700 hover:border-mint-200 hover:bg-mint-50"
                    }
                    onClick={() => openStatusDialog(clinic)}
                  >
                    {clinic.isActive ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {clinic.isActive ? "Deactivate" : "Reactivate"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open && !saving) {
            setFormOpen(false);
            setEditing(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit clinic" : "Add clinic"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update the clinic information used across CareSync."
                : "Add a partner clinic location for in-person consultations."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="clinic-name">Name *</Label>
              <Input
                id="clinic-name"
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, name: event.target.value }))
                }
                placeholder="CareSync Central Clinic"
                maxLength={150}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clinic-phone">Phone</Label>
              <Input
                id="clinic-phone"
                value={form.phone}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, phone: event.target.value }))
                }
                placeholder="+1 555 010 2000"
                maxLength={30}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="clinic-address">Address *</Label>
              <Input
                id="clinic-address"
                value={form.address}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, address: event.target.value }))
                }
                placeholder="123 Health Avenue, Suite 400, Springfield"
                maxLength={300}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="clinic-location">Location</Label>
              <Input
                id="clinic-location"
                value={form.location}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, location: event.target.value }))
                }
                placeholder="Springfield, IL"
                maxLength={150}
              />
              <p className="text-[11px] text-slate-400">
                City or area displayed in listings and used for location filters.
              </p>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="clinic-description">Description</Label>
              <Textarea
                id="clinic-description"
                value={form.description}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, description: event.target.value }))
                }
                placeholder="Services, facilities, accessibility notes, and parking information."
                maxLength={2000}
                rows={3}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="clinic-image">Image URL</Label>
              <Input
                id="clinic-image"
                value={form.image}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, image: event.target.value }))
                }
                placeholder="https://example.com/clinic.jpg"
                maxLength={500}
              />
              <p className="text-[11px] text-slate-400">
                {editing
                  ? "Enter a new http(s) URL to replace the current image. Leave blank to keep it."
                  : "Optional http(s) URL for a cover image."}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clinic-latitude">Latitude</Label>
              <Input
                id="clinic-latitude"
                type="number"
                step="any"
                min={-90}
                max={90}
                value={form.latitude}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, latitude: event.target.value }))
                }
                placeholder="39.7817"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clinic-longitude">Longitude</Label>
              <Input
                id="clinic-longitude"
                type="number"
                step="any"
                min={-180}
                max={180}
                value={form.longitude}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, longitude: event.target.value }))
                }
                placeholder="-89.6501"
              />
            </div>
            <p className="text-[11px] text-slate-400 sm:col-span-2">
              Provide both coordinates to set or update the clinic map location, or leave both
              blank. Latitude range -90 to 90; longitude range -180 to 180.
            </p>
            <label className="flex items-center gap-2 text-sm font-medium text-navy-900 sm:col-span-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, isActive: event.target.checked }))
                }
                className="h-4 w-4 rounded border-navy-300 accent-brand-600"
              />
              Active and available for public listings and new slots
            </label>
            <div className="sm:col-span-2">
              <FieldError>{formError}</FieldError>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setFormOpen(false);
                setEditing(null);
              }}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button variant="brand" onClick={handleSubmit} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Saving..." : editing ? "Save changes" : "Create clinic"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open && !statusSaving) setStatusTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {statusTarget?.nextActive ? "Reactivate this clinic?" : "Deactivate this clinic?"}
            </DialogTitle>
            <DialogDescription>{statusTarget?.clinic.name}</DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-slate-600">
            {statusTarget?.nextActive
              ? "The clinic will become available for public listings and doctors will be able to assign it to their profile and new slots again."
              : "The clinic will be hidden from public listings and doctors cannot assign it to new slots. Existing appointments and historical records are preserved."}
          </p>
          <FieldError>{statusError}</FieldError>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setStatusTarget(null)}
              disabled={statusSaving}
            >
              Cancel
            </Button>
            <Button
              variant={statusTarget?.nextActive ? "brand" : "danger"}
              onClick={handleToggleStatus}
              disabled={statusSaving}
            >
              {statusSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {statusSaving
                ? "Updating..."
                : statusTarget?.nextActive
                  ? "Reactivate clinic"
                  : "Deactivate clinic"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
