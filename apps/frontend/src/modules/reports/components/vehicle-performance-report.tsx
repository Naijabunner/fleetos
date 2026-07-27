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
import { useVehicles } from "@/modules/vehicles/hooks";
import { API_ENDPOINTS } from "@/services";
import { useDownloadReport } from "../hooks";
import { ReportCard } from "./report-card";
import {
  vehiclePerformanceFilterSchema,
  type VehiclePerformanceFilterValues,
} from "../schemas";

const DEFAULT_VALUES: VehiclePerformanceFilterValues = {
  vehicleId: "ALL",
  from: "",
  to: "",
  format: "csv",
};

export function VehiclePerformanceReport() {
  const { data: vehicles = [] } = useVehicles();
  const downloadMutation = useDownloadReport();

  const form = useForm<VehiclePerformanceFilterValues>({
    resolver: zodResolver(vehiclePerformanceFilterSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = form.handleSubmit((values) => {
    downloadMutation.mutate({
      path: API_ENDPOINTS.REPORTS.VEHICLE_PERFORMANCE,
      filenameBase: "vehicle-performance",
      format: values.format,
      params: {
        vehicleId: values.vehicleId === "ALL" ? undefined : values.vehicleId,
        from: values.from,
        to: values.to,
      },
    });
  });

  return (
    <ReportCard
      title="Vehicle Performance"
      description="Is this vehicle profitable — earnings and expenses, not payables or remittance."
      control={form.control}
      onSubmit={onSubmit}
      isSubmitting={downloadMutation.isPending}
      filenameBase="vehicle-performance"
    >
      <Field>
        <FieldLabel htmlFor="vehicle-performance-vehicle">Vehicle</FieldLabel>
        <Controller
          control={form.control}
          name="vehicleId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="vehicle-performance-vehicle" className="w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "ALL"
                      ? "All vehicles"
                      : vehicles.find((vehicle) => vehicle.id === value)?.plateNumber
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All vehicles</SelectItem>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.plateNumber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <div />

      <Field data-invalid={!!form.formState.errors.from}>
        <FieldLabel htmlFor="vehicle-performance-from">From</FieldLabel>
        <Input id="vehicle-performance-from" type="date" {...form.register("from")} />
        <FieldError errors={[form.formState.errors.from]} />
      </Field>

      <Field data-invalid={!!form.formState.errors.to}>
        <FieldLabel htmlFor="vehicle-performance-to">To</FieldLabel>
        <Input id="vehicle-performance-to" type="date" {...form.register("to")} />
        <FieldError errors={[form.formState.errors.to]} />
      </Field>
    </ReportCard>
  );
}
