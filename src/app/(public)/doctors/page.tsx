"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import useSWR from "swr";
import { Filter, Loader2, RefreshCw, Search, SlidersHorizontal, Stethoscope, X } from "lucide-react";
import { fetcher } from "@/lib/hooks";
import type { Department, DoctorListResult } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { DoctorCard } from "@/components/shared/doctor-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";

interface DoctorListUrlState {
  search: string;
  department: string;
  location: string;
  minFee: string;
  maxFee: string;
  sort: string;
  page: number;
}

function DoctorListContent() {
  const searchParams = useSearchParams();
  const urlState: DoctorListUrlState = {
    search: searchParams.get("search") ?? "",
    department: searchParams.get("department") ?? "",
    location: searchParams.get("location") ?? "",
    minFee: searchParams.get("minFee") ?? "",
    maxFee: searchParams.get("maxFee") ?? "",
    sort: searchParams.get("sort") ?? "rating",
    page: Math.max(1, Number(searchParams.get("page") ?? "1") || 1),
  };
  return <DoctorListView key={searchParams.toString()} url={urlState} />;
}

function DoctorListView({ url }: { url: DoctorListUrlState }) {
  const router = useRouter();

  const urlSearch = url.search;
  const urlDepartment = url.department;
  const urlLocation = url.location;
  const urlMinFee = url.minFee;
  const urlMaxFee = url.maxFee;
  const urlSort = url.sort;
  const urlPage = url.page;

  const [form, setForm] = useState({
    search: urlSearch,
    department: urlDepartment,
    location: urlLocation,
    minFee: urlMinFee,
    maxFee: urlMaxFee,
    sort: urlSort,
  });

  const { data: departmentData } = useSWR<{ departments: Department[] }>(
    "/departments",
    fetcher,
  );
  const departments = departmentData?.departments ?? [];

  const apiParams = new URLSearchParams();
  if (urlSearch) apiParams.set("search", urlSearch);
  if (urlDepartment) apiParams.set("department", urlDepartment);
  if (urlLocation) apiParams.set("location", urlLocation);
  if (urlMinFee && Number.isFinite(Number(urlMinFee))) {
    apiParams.set("minFee", String(Math.round(Number(urlMinFee) * 100)));
  }
  if (urlMaxFee && Number.isFinite(Number(urlMaxFee))) {
    apiParams.set("maxFee", String(Math.round(Number(urlMaxFee) * 100)));
  }
  apiParams.set("sort", ["rating", "fee_asc", "fee_desc", "newest"].includes(urlSort) ? urlSort : "rating");
  apiParams.set("page", String(urlPage));
  apiParams.set("pageSize", "9");

  const queryString = apiParams.toString();
  const { data, error, isLoading, mutate } = useSWR<DoctorListResult>(
    `/doctors?${queryString}`,
    fetcher,
  );

  function updateUrl(nextPage = 1) {
    const params = new URLSearchParams();
    if (form.search.trim()) params.set("search", form.search.trim());
    if (form.department) params.set("department", form.department);
    if (form.location.trim()) params.set("location", form.location.trim());
    if (form.minFee.trim()) params.set("minFee", form.minFee.trim());
    if (form.maxFee.trim()) params.set("maxFee", form.maxFee.trim());
    if (form.sort && form.sort !== "rating") params.set("sort", form.sort);
    if (nextPage > 1) params.set("page", String(nextPage));
    router.push(`/doctors${params.toString() ? `?${params.toString()}` : ""}`);
  }

  function handleSortChange(value: string) {
    setForm((current) => ({ ...current, sort: value }));
    const params = new URLSearchParams(paramsWithoutSort());
    if (value !== "rating") params.set("sort", value);
    router.push(`/doctors${params.toString() ? `?${params.toString()}` : ""}`);
  }

  function paramsWithoutSort() {
    const current = new URLSearchParams();
    const active = new URLSearchParams(queryString);
    active.delete("sort");
    active.delete("page");
    active.delete("pageSize");
    active.forEach((value, key) => {
      if (key === "minFee" || key === "maxFee") {
        current.set(key, String(Number(value) / 100));
      } else {
        current.set(key, value);
      }
    });
    return current;
  }

  function resetFilters() {
    setForm({ search: "", department: "", location: "", minFee: "", maxFee: "", sort: "rating" });
    router.push("/doctors");
  }

  const hasActiveFilters =
    Boolean(urlSearch || urlDepartment || urlLocation || urlMinFee || urlMaxFee) || urlSort !== "rating";
  const doctors = data?.doctors ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Stethoscope className="h-3.5 w-3.5" />
            Verified specialist directory
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl dark:text-navy-50">
            Find the right specialist
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-navy-300">
            Search real, verified doctor profiles by name, specialty, department, location, fee,
            and patient rating.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/clinics">Browse clinics &amp; departments</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside>
          <Card className="p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <SlidersHorizontal className="h-4 w-4 text-brand-600" />
                Filters
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                >
                  <X className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                updateUrl(1);
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="filter-search">Search</Label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="filter-search"
                    value={form.search}
                    onChange={(event) => setForm({ ...form, search: event.target.value })}
                    placeholder="Name or specialty"
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-department">Department</Label>
                <Select
                  id="filter-department"
                  value={form.department}
                  onChange={(event) => setForm({ ...form, department: event.target.value })}
                >
                  <option value="">All departments</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.slug}>
                      {department.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-location">Location</Label>
                <Input
                  id="filter-location"
                  value={form.location}
                  onChange={(event) => setForm({ ...form, location: event.target.value })}
                  placeholder="City or area"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="filter-min-fee">Min fee ($)</Label>
                  <Input
                    id="filter-min-fee"
                    type="number"
                    min={0}
                    step="1"
                    value={form.minFee}
                    onChange={(event) => setForm({ ...form, minFee: event.target.value })}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="filter-max-fee">Max fee ($)</Label>
                  <Input
                    id="filter-max-fee"
                    type="number"
                    min={0}
                    step="1"
                    value={form.maxFee}
                    onChange={(event) => setForm({ ...form, maxFee: event.target.value })}
                    placeholder="200"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-sort">Sort by</Label>
                <Select
                  id="filter-sort"
                  value={form.sort}
                  onChange={(event) => handleSortChange(event.target.value)}
                >
                  <option value="rating">Highest rating</option>
                  <option value="fee_asc">Fee: low to high</option>
                  <option value="fee_desc">Fee: high to low</option>
                  <option value="newest">Newest profiles</option>
                </Select>
              </div>
              <Button type="submit" variant="brand" className="w-full">
                <Filter className="h-4 w-4" />
                Apply filters
              </Button>
            </form>
          </Card>
        </aside>

        <section aria-live="polite">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-4 py-3">
            <p className="text-sm text-slate-600">
              {isLoading ? (
                "Loading specialists..."
              ) : (
                <>
                  Showing <span className="font-semibold text-navy-900">{doctors.length}</span> of{" "}
                  <span className="font-semibold text-navy-900">{data?.pagination.total ?? 0}</span>{" "}
                  verified specialists
                </>
              )}
            </p>
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {urlSearch && (
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                    “{urlSearch}”
                  </span>
                )}
                {urlDepartment && (
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                    {departments.find((d) => d.slug === urlDepartment)?.name ?? urlDepartment}
                  </span>
                )}
                {urlLocation && (
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                    {urlLocation}
                  </span>
                )}
                {(urlMinFee || urlMaxFee) && (
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                    ${urlMinFee || "0"} – ${urlMaxFee || "any"}
                  </span>
                )}
              </div>
            )}
          </div>

          {error ? (
            <EmptyState
              icon={RefreshCw}
              title="Unable to load specialists"
              description={
                error instanceof Error
                  ? error.message
                  : "Check that the CareSync API server is running and try again."
              }
              action={
                <Button variant="brand" onClick={() => mutate()}>
                  <RefreshCw className="h-4 w-4" />
                  Try again
                </Button>
              }
            />
          ) : isLoading ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="rounded-2xl border border-navy-100 bg-white p-5">
                  <div className="flex gap-4">
                    <Skeleton className="h-14 w-14 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                  <Skeleton className="mt-5 h-3 w-full" />
                  <Skeleton className="mt-2 h-3 w-4/5" />
                  <Skeleton className="mt-6 h-10 w-full" />
                </div>
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No specialists match these filters"
              description="Try broadening your search, changing the department, or resetting the fee range."
              action={
                <Button variant="brand" onClick={resetFilters}>
                  Reset filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {doctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
              <div className="mt-6">
                <Pagination
                  pagination={data?.pagination ?? { page: 1, pageSize: 9, total: 0, totalPages: 1 }}
                  onPageChange={(page) => {
                    const params = new URLSearchParams();
                    if (form.search.trim()) params.set("search", form.search.trim());
                    if (form.department) params.set("department", form.department);
                    if (form.location.trim()) params.set("location", form.location.trim());
                    if (form.minFee.trim()) params.set("minFee", form.minFee.trim());
                    if (form.maxFee.trim()) params.set("maxFee", form.maxFee.trim());
                    if (form.sort && form.sort !== "rating") params.set("sort", form.sort);
                    if (page > 1) params.set("page", String(page));
                    router.push(`/doctors${params.toString() ? `?${params.toString()}` : ""}`);
                  }}
                />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
          Loading specialist directory...
        </div>
      }
    >
      <DoctorListContent />
    </Suspense>
  );
}
