"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import {
  ArrowRight,
  Building2,
  Clock,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Stethoscope,
} from "lucide-react";
import { fetcher } from "@/lib/hooks";
import { departmentIcon } from "@/lib/icons";
import type { Clinic, Department } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";

export default function ClinicsPage() {
  const { data: clinicData, error: clinicError, isLoading: clinicsLoading, mutate } = useSWR<{ clinics: Clinic[] }>(
    "/clinics",
    fetcher,
  );
  const { data: departmentData, isLoading: departmentsLoading } = useSWR<{ departments: Department[] }>(
    "/departments",
    fetcher,
  );
  const [search, setSearch] = useState("");

  const clinics = clinicData?.clinics ?? [];
  const departments = departmentData?.departments ?? [];
  const normalizedSearch = search.trim().toLowerCase();
  const filteredDepartments = normalizedSearch
    ? departments.filter(
        (department) =>
          department.name.toLowerCase().includes(normalizedSearch) ||
          (department.description ?? "").toLowerCase().includes(normalizedSearch),
      )
    : departments;
  const filteredClinics = normalizedSearch
    ? clinics.filter(
        (clinic) =>
          clinic.name.toLowerCase().includes(normalizedSearch) ||
          clinic.address.toLowerCase().includes(normalizedSearch) ||
          (clinic.location ?? "").toLowerCase().includes(normalizedSearch),
      )
    : clinics;

  return (
    <div>
      <section className="border-b border-navy-100 bg-gradient-to-b from-brand-50/70 to-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Badge variant="brand" className="mb-4">
            <Building2 className="h-3.5 w-3.5" />
            Clinics &amp; departments
          </Badge>
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl lg:text-5xl">
            Explore care departments and partner clinics
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Browse the specialties available on CareSync, learn what each department covers, and
            find partner clinic locations offering in-person visits.
          </p>
          <div className="mt-7 max-w-md">
            <label className="relative block">
              <span className="sr-only">Search departments or clinics</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search departments, clinics, or locations"
                className="h-12 pl-10"
              />
            </label>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">Departments</h2>
            <p className="mt-1 text-sm text-slate-600">Choose a department to see verified specialists.</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/doctors">All doctors</Link>
          </Button>
        </div>

        {departmentsLoading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-36 w-full" />
            ))}
          </div>
        ) : filteredDepartments.length === 0 ? (
          <EmptyState
            className="mt-6"
            icon={Stethoscope}
            title="No departments match your search"
            description="Try a different keyword or clear the search to view all departments."
            action={
              <Button variant="outline" onClick={() => setSearch("")}>
                Clear search
              </Button>
            }
          />
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDepartments.map((department) => {
              const Icon = departmentIcon(department.slug, department.name);
              return (
                <article
                  key={department.id}
                  className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-[0_10px_35px_-28px_rgba(7,36,56,0.28)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <Badge variant="mint">Active department</Badge>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{department.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {department.description || "Verified specialists in this department are available for consultation."}
                  </p>
                  <Button asChild variant="outline" size="sm" className="mt-4 w-fit">
                    <Link href={`/doctors?department=${department.slug}`}>
                      Find doctors <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="border-t border-navy-100 bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-navy-900">Partner clinics</h2>
              <p className="mt-1 text-sm text-slate-600">
                In-person consultations take place at these CareSync network clinics.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => mutate()}>
              <RefreshCw className="h-4 w-4" />
              Refresh clinics
            </Button>
          </div>

          {clinicsLoading ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-72 w-full" />
              ))}
            </div>
          ) : clinicError ? (
            <EmptyState
              className="mt-6"
              icon={RefreshCw}
              title="Unable to load clinics"
              description={clinicError instanceof Error ? clinicError.message : "Please try again."}
              action={
                <Button variant="brand" onClick={() => mutate()}>
                  Try again
                </Button>
              }
            />
          ) : filteredClinics.length === 0 ? (
            <EmptyState
              className="mt-6"
              icon={Building2}
              title="No clinics match your search"
              description="Try another location or clinic name, or clear the search."
              action={
                <Button variant="outline" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredClinics.map((clinic, index) => (
                <Card key={clinic.id} className="flex flex-col overflow-hidden">
                  <div
                    className={`relative h-40 ${
                      index % 3 === 0
                        ? "bg-gradient-to-br from-navy-800 to-brand-600"
                        : index % 3 === 1
                          ? "bg-gradient-to-br from-brand-600 to-mint-500"
                          : "bg-gradient-to-br from-navy-900 to-navy-600"
                    }`}
                  >
                    {clinic.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={clinic.image} alt={clinic.name} className="h-full w-full object-cover opacity-85" />
                    ) : (
                      <div className="grid h-full place-items-center">
                        <Building2 className="h-12 w-12 text-white/75" />
                      </div>
                    )}
                    <Badge variant="mint" className="absolute left-4 top-4 bg-white/95">
                      Partner clinic
                    </Badge>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold text-navy-900">{clinic.name}</h3>
                    <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      {clinic.address}
                      {clinic.location ? `, ${clinic.location}` : ""}
                    </p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                      {clinic.description ||
                        "A CareSync network clinic supporting coordinated online and in-person specialist care."}
                    </p>
                    {clinic.phone && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                        <Phone className="h-3.5 w-3.5 text-brand-600" />
                        {clinic.phone}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button asChild variant="brand" size="sm">
                        <Link href={clinic.location ? `/doctors?location=${encodeURIComponent(clinic.location)}` : "/doctors"}>
                          Find doctors here
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href="/doctors">
                          <Clock className="h-4 w-4" />
                          Book a visit
                        </Link>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
