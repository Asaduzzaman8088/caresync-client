"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp, LayoutGrid, type LucideIcon } from "lucide-react";
import { departmentIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { Department } from "@/types";

const ALL_DEPARTMENTS = "__all_departments__";

interface DepartmentSelectProps {
  id?: string;
  departments: Department[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

export function DepartmentSelect({ id, departments, value, onValueChange, className }: DepartmentSelectProps) {
  const selected = departments.find((department) => department.slug === value);

  return (
    <Select.Root
      value={value || ALL_DEPARTMENTS}
      onValueChange={(nextValue) => onValueChange(nextValue === ALL_DEPARTMENTS ? "" : nextValue)}
    >
      <Select.Trigger
        id={id}
        aria-label="Choose a department"
        className={cn(
          "group flex h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-navy-200 bg-white px-3 text-left text-sm font-medium text-navy-900 shadow-sm outline-none transition-colors hover:border-brand-400 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-200 data-[state=open]:border-brand-500 data-[state=open]:ring-2 data-[state=open]:ring-brand-100",
          className,
        )}
      >
        <LayoutGrid aria-hidden className="h-4 w-4 shrink-0 text-brand-600" />
        <span className="min-w-0 flex-1 truncate">
          <Select.Value>{selected?.name ?? (value || "All departments")}</Select.Value>
        </span>
        <Select.Icon asChild>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          position="popper"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-[60] flex max-h-[min(25rem,var(--radix-select-content-available-height))] w-[max(15rem,var(--radix-select-trigger-width))] max-w-[var(--radix-select-content-available-width)] origin-[var(--radix-select-content-transform-origin)] flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white p-1.5 text-navy-900 shadow-[0_18px_55px_-16px_rgba(7,36,56,0.32),0_4px_12px_-5px_rgba(7,36,56,0.12)] motion-safe:animate-[department-menu-in_160ms_ease-out]"
        >
          <Select.ScrollUpButton className="flex h-6 shrink-0 items-center justify-center text-brand-600">
            <ChevronUp aria-hidden className="h-4 w-4" />
          </Select.ScrollUpButton>
          <Select.Viewport className="min-h-0">
            <DepartmentOption value={ALL_DEPARTMENTS} label="All departments" icon={LayoutGrid} />
            {departments.length > 0 && <Select.Separator className="mx-2 my-1.5 h-px bg-navy-100" />}
            {departments.map((department) => (
              <DepartmentOption
                key={department.id}
                value={department.slug}
                label={department.name}
                icon={departmentIcon(department.slug, department.name)}
              />
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="flex h-6 shrink-0 items-center justify-center text-brand-600">
            <ChevronDown aria-hidden className="h-4 w-4" />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

function DepartmentOption({ value, label, icon: Icon }: { value: string; label: string; icon: LucideIcon }) {
  return (
    <Select.Item
      value={value}
      textValue={label}
      className="group relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 pr-8 text-sm font-medium text-navy-800 outline-none transition-colors data-[highlighted]:bg-navy-50 data-[state=checked]:bg-brand-50 data-[state=checked]:text-brand-800"
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy-50 text-brand-700 transition-colors group-data-[highlighted]:bg-white group-data-[state=checked]:bg-brand-100">
        <Icon aria-hidden className="h-4 w-4" />
      </span>
      <Select.ItemText>{label}</Select.ItemText>
      <Select.ItemIndicator className="absolute right-2.5 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white">
        <Check aria-hidden className="h-3 w-3" strokeWidth={3} />
      </Select.ItemIndicator>
    </Select.Item>
  );
}
