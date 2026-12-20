import { Badge, type BadgeProps } from "@/components/ui/badge";

const MAP: Record<string, { variant: NonNullable<BadgeProps["variant"]>; label: string }> = {
  Pending: { variant: "warning", label: "Pending" },
  Confirmed: { variant: "info", label: "Confirmed" },
  "In-Progress": { variant: "brand", label: "In Progress" },
  Completed: { variant: "mint", label: "Completed" },
  Cancelled: { variant: "danger", label: "Cancelled" },
  Paid: { variant: "mint", label: "Paid" },
  Failed: { variant: "danger", label: "Failed" },
  Refunded: { variant: "purple", label: "Refunded" },
  Available: { variant: "mint", label: "Available" },
  Reserved: { variant: "warning", label: "Reserved" },
  Booked: { variant: "info", label: "Booked" },
  Approved: { variant: "mint", label: "Approved" },
  Rejected: { variant: "danger", label: "Rejected" },
  Online: { variant: "brand", label: "Online" },
  "In-Person": { variant: "outline", label: "In-Person" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const item = MAP[status] ?? { variant: "default" as const, label: status };
  return (
    <Badge variant={item.variant} className={className}>
      {item.label}
    </Badge>
  );
}
