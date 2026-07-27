"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_ENDPOINTS } from "@/services";
import { useDownloadReport } from "../hooks";
import { ReportCard } from "./report-card";
import { TREND_GRANULARITY_OPTIONS } from "../constants";
import { trendFilterSchema, type TrendFilterValues } from "../schemas";

const DEFAULT_VALUES: TrendFilterValues = {
  granularity: "monthly",
  from: "",
  to: "",
  format: "csv",
};

export function TrendReport() {
  const downloadMutation = useDownloadReport();

  const form = useForm<TrendFilterValues>({
    resolver: zodResolver(trendFilterSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = form.handleSubmit((values) => {
    downloadMutation.mutate({
      path: API_ENDPOINTS.REPORTS.TREND,
      filenameBase: "trend",
      format: values.format,
      params: {
        granularity: values.granularity,
        from: values.from,
        to: values.to,
      },
    });
  });

  return (
    <ReportCard
      title="Trend"
      description="Earnings, expenses, and net revenue over time. PDF includes a chart."
      control={form.control}
      onSubmit={onSubmit}
      isSubmitting={downloadMutation.isPending}
      filenameBase="trend"
    >
      <Field>
        <FieldLabel htmlFor="trend-granularity">Granularity</FieldLabel>
        <Controller
          control={form.control}
          name="granularity"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="trend-granularity" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TREND_GRANULARITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <div />

      <Field data-invalid={!!form.formState.errors.from}>
        <FieldLabel htmlFor="trend-from">From</FieldLabel>
        <Input id="trend-from" type="date" {...form.register("from")} />
        <FieldError errors={[form.formState.errors.from]} />
      </Field>

      <Field data-invalid={!!form.formState.errors.to}>
        <FieldLabel htmlFor="trend-to">To</FieldLabel>
        <Input id="trend-to" type="date" {...form.register("to")} />
        <FieldError errors={[form.formState.errors.to]} />
      </Field>
    </ReportCard>
  );
}
