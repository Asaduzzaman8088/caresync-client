"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiPatch, apiPost } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage } from "@/lib/utils";
import type { Department } from "@/types";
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

interface DepartmentForm {
  name: string;
  slug: string;
  description: string;
  icon: string;
  image: string;
  isActive: boolean;
}

interface StatusTarget {
  department: Department;
  nextActive: boolean;
}

const EMPTY_FORM: DepartmentForm = {
  name: "",
  slug: "",
  description: "",
  icon: "",
  image: "",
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

export function AdminDepartments() {
  const { data, error, isLoading, mutate } = useSWR<{ departments: Department[] }>(
    "/departments?includeInactive=true",
    fetcher,
  );
  const departments = data?.departments ?? [];

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<DepartmentForm>(EMPTY_FORM);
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

  function openEdit(department: Department) {
    setEditing(department);
    setForm({
      name: department.name,
      slug: department.slug,
      description: department.description ?? "",
      icon: department.icon ?? "",
      image: department.image ?? "",
      isActive: department.isActive,
    });
    setFormError("");
    setFormOpen(true);
  }

  function openStatusDialog(department: Department) {
    setStatusTarget({ department, nextActive: !department.isActive });
    setStatusError("");
  }

  async function handleSubmit() {
    const name = form.name.trim();
    const slugValue = form.slug.trim();
    const description = form.description.trim();
    const icon = form.icon.trim();
    const imageValue = form.image.trim();

    if (name.length < 2 || name.length > 100) {
      setFormError("Name must be between 2 and 100 characters.");
      return;
    }
    if (slugValue && !/^[a-z0-9-]+$/.test(slugValue)) {
      setFormError("Slug may contain lowercase letters, numbers, and hyphens only.");
      return;
    }
    if (description.length > 2000) {
      setFormError("Description must be 2000 characters or fewer.");
      return;
    }
    if (icon.length > 100) {
      setFormError("Icon must be 100 characters or fewer.");
      return;
    }
    if (imageValue && !isValidHttpUrl(imageValue)) {
      setFormError("Image URL must start with http:// or https://.");
      return;
    }

    const payload: {
      name: string;
      description: string;
      icon: string;
      isActive: boolean;
      slug?: string;
      image?: string;
    } = {
      name,
      description,
      icon,
      isActive: form.isActive,
    };
    if (slugValue) payload.slug = slugValue;
    if (imageValue) payload.image = imageValue;

    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await apiPatch(`/departments/${editing.id}`, payload);
        toast.success("Department updated.");
      } else {
        await apiPost("/departments", payload);
        toast.success("Department created.");
      }
      setFormOpen(false);
      setEditing(null);
      await mutate();
    } catch (err) {
      const message = extractErrorMessage(err);
      setFormError(message);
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
        await apiPatch(`/departments/${statusTarget.department.id}`, { isActive: true });
        toast.success(`${statusTarget.department.name} was reactivated.`);
      } else {
        await apiDelete(`/departments/${statusTarget.department.id}`);
        toast.success(`${statusTarget.department.name} was deactivated.`);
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
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Departments</h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize medical specialties shown in the public directory and used to filter doctors.
            Deactivated departments stay on existing records but are hidden from new assignments.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => mutate()}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button variant="brand" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add department
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-48 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load departments"
          description={extractErrorMessage(error)}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No departments yet"
          description="Create your first department so doctors can be categorized and patients can browse specialties."
          action={
            <Button variant="brand" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add department
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((department) => (
            <Card key={department.id} className={department.isActive ? "" : "opacity-80"}>
              <CardContent className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {department.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={department.image}
                        alt={`${department.name} department`}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                        <Building2 className="h-5 w-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-bold text-navy-900">{department.name}</p>
                        <Badge variant={department.isActive ? "mint" : "muted"}>
                          {department.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        /{department.slug}
                        {department.icon ? ` · ${department.icon}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 min-h-[3.75rem] text-sm leading-relaxed text-slate-600">
                  {department.description ?? "No description provided."}
                </p>
                <div className="mt-auto flex flex-wrap justify-end gap-2 pt-4">
                  <Button variant="outline" size="sm" onClick={() => openEdit(department)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      department.isActive
                        ? "text-red-700 hover:border-red-200 hover:bg-red-50"
                        : "text-mint-700 hover:border-mint-200 hover:bg-mint-50"
                    }
                    onClick={() => openStatusDialog(department)}
                  >
                    {department.isActive ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {department.isActive ? "Deactivate" : "Reactivate"}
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
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit department" : "Add department"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update how this specialty appears to patients and doctors."
                : "Create a new specialty category for the CareSync directory."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="department-name">Name *</Label>
              <Input
                id="department-name"
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, name: event.target.value }))
                }
                placeholder="Cardiology"
                maxLength={100}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="department-slug">Slug</Label>
              <Input
                id="department-slug"
                value={form.slug}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, slug: event.target.value }))
                }
                placeholder="cardiology"
                maxLength={100}
              />
              <p className="text-[11px] text-slate-400">
                Lowercase letters, numbers, and hyphens only. Blank generates one from the name
                {editing ? "; leaving it unchanged keeps the current slug." : "."}
              </p>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="department-description">Description</Label>
              <Textarea
                id="department-description"
                value={form.description}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, description: event.target.value }))
                }
                placeholder="Heart and cardiovascular care, including diagnostics and follow-up."
                maxLength={2000}
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="department-icon">Icon</Label>
              <Input
                id="department-icon"
                value={form.icon}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, icon: event.target.value }))
                }
                placeholder="HeartPulse"
                maxLength={100}
              />
              <p className="text-[11px] text-slate-400">
                Optional label or emoji displayed alongside the department.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="department-image">Image URL</Label>
              <Input
                id="department-image"
                value={form.image}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, image: event.target.value }))
                }
                placeholder="https://example.com/department.jpg"
                maxLength={500}
              />
              <p className="text-[11px] text-slate-400">
                {editing
                  ? "Enter a new http(s) URL to replace the current image. Leave blank to keep it."
                  : "Optional http(s) URL for a cover image."}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-navy-900 sm:col-span-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, isActive: event.target.checked }))
                }
                className="h-4 w-4 rounded border-navy-300 accent-brand-600"
              />
              Active and visible to patients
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
              {saving ? "Saving..." : editing ? "Save changes" : "Create department"}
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
              {statusTarget?.nextActive
                ? "Reactivate this department?"
                : "Deactivate this department?"}
            </DialogTitle>
            <DialogDescription>{statusTarget?.department.name}</DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-slate-600">
            {statusTarget?.nextActive
              ? "Patients will see this department in the public directory again, and doctors will be able to select it when updating their profiles."
              : "The department will be hidden from public listings and cannot be assigned to doctors or used as a filter. Existing doctors, appointments, and records are preserved."}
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
                  ? "Reactivate department"
                  : "Deactivate department"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
