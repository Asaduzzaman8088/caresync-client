"use client";

import { useState } from "react";
import useSWR from "swr";
import { Pagination } from "@/components/shared/pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { buildQuery } from "@/lib/api";
import { fetcher } from "@/lib/hooks";
import { extractErrorMessage, formatDate } from "@/lib/utils";
import type { Pagination as PaginationMeta } from "@/types";

interface SupportTicket {
  reference: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export function AdminSupport() {
  const [page, setPage] = useState(1);
  const { data, error, isLoading } = useSWR<{ tickets: SupportTicket[]; pagination: PaginationMeta }>(
    `/admin/support-tickets${buildQuery({ page })}`,
    fetcher,
  );

  if (isLoading) return <Skeleton className="h-40 w-full" />;
  if (error) return <p role="alert">{extractErrorMessage(error)}</p>;
  if (!data?.tickets.length) return <p>No support tickets yet.</p>;

  return (
    <section aria-label="Support tickets" className="space-y-4">
      {data.tickets.map((ticket) => (
        <Card key={ticket.reference}>
          <CardHeader>
            <CardTitle className="wrap-anywhere text-base">{ticket.subject}</CardTitle>
            <p className="wrap-anywhere text-xs text-slate-500">
              {ticket.reference} · {formatDate(ticket.createdAt)}
            </p>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="wrap-anywhere">
              {ticket.name} · <a className="underline" href={`mailto:${encodeURIComponent(ticket.email).replace("%40", "@")}`}>{ticket.email}</a>
            </p>
            <p className="wrap-anywhere whitespace-pre-wrap">{ticket.message}</p>
          </CardContent>
        </Card>
      ))}
      <Pagination pagination={data.pagination} onPageChange={setPage} />
    </section>
  );
}
