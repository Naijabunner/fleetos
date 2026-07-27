"use client";

import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import type { DashboardDateRange } from "../types";

interface DateRangeFilterProps {
  value: DashboardDateRange;
  onChange: (range: DashboardDateRange) => void;
}

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field>
        <FieldLabel htmlFor="dashboard-range-from">From</FieldLabel>
        <Input
          id="dashboard-range-from"
          type="date"
          value={value.from}
          max={value.to}
          onChange={(event) => onChange({ from: event.target.value, to: value.to })}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="dashboard-range-to">To</FieldLabel>
        <Input
          id="dashboard-range-to"
          type="date"
          value={value.to}
          min={value.from}
          onChange={(event) => onChange({ from: value.from, to: event.target.value })}
        />
      </Field>
    </div>
  );
}
