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
import { useDrivers } from "@/modules/drivers/hooks";
import { API_ENDPOINTS } from "@/services";
import { useDownloadReport } from "../hooks";
import { ReportCard } from "./report-card";
import { driverStatementFilterSchema, type DriverStatementFilterValues } from "../schemas";

const DEFAULT_VALUES: DriverStatementFilterValues = {
  driverId: "",
  from: "",
  to: "",
  format: "csv",
};

export function DriverStatementReport() {
  const { data: drivers = [] } = useDrivers();
  const downloadMutation = useDownloadReport();

  const form = useForm<DriverStatementFilterValues>({
    resolver: zodResolver(driverStatementFilterSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = form.handleSubmit((values) => {
    downloadMutation.mutate({
      path: API_ENDPOINTS.REPORTS.DRIVER_STATEMENT,
      filenameBase: "driver-statement",
      format: values.format,
      params: {
        driverId: values.driverId,
        from: values.from,
        to: values.to,
      },
    });
  });

  return (
    <ReportCard
      title="Driver Statement"
      description="One driver's settlement history as a running ledger, with a cumulative balance."
      control={form.control}
      onSubmit={onSubmit}
      isSubmitting={downloadMutation.isPending}
      filenameBase="driver-statement"
    >
      <Field data-invalid={!!form.formState.errors.driverId}>
        <FieldLabel htmlFor="driver-statement-driver">Driver</FieldLabel>
        <Controller
          control={form.control}
          name="driverId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="driver-statement-driver" className="w-full">
                <SelectValue placeholder="Select driver">
                  {(value: string) => drivers.find((driver) => driver.id === value)?.fullName}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {drivers.map((driver) => (
                  <SelectItem key={driver.id} value={driver.id}>
                    {driver.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError errors={[form.formState.errors.driverId]} />
      </Field>

      <div />

      <Field data-invalid={!!form.formState.errors.from}>
        <FieldLabel htmlFor="driver-statement-from">From</FieldLabel>
        <Input id="driver-statement-from" type="date" {...form.register("from")} />
      </Field>

      <Field data-invalid={!!form.formState.errors.to}>
        <FieldLabel htmlFor="driver-statement-to">To</FieldLabel>
        <Input id="driver-statement-to" type="date" {...form.register("to")} />
      </Field>
    </ReportCard>
  );
}
