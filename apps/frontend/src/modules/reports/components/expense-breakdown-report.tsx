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
import { useCategories } from "@/modules/categories/hooks";
import { useDrivers } from "@/modules/drivers/hooks";
import { useVehicles } from "@/modules/vehicles/hooks";
import { API_ENDPOINTS } from "@/services";
import { useDownloadReport } from "../hooks";
import { ReportCard } from "./report-card";
import { expenseBreakdownFilterSchema, type ExpenseBreakdownFilterValues } from "../schemas";

const DEFAULT_VALUES: ExpenseBreakdownFilterValues = {
  category: "ALL",
  driverId: "ALL",
  vehicleId: "ALL",
  from: "",
  to: "",
  format: "csv",
};

export function ExpenseBreakdownReport() {
  const { data: categories = [] } = useCategories({ type: "EXPENSE" });
  const { data: drivers = [] } = useDrivers();
  const { data: vehicles = [] } = useVehicles();
  const downloadMutation = useDownloadReport();

  const form = useForm<ExpenseBreakdownFilterValues>({
    resolver: zodResolver(expenseBreakdownFilterSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = form.handleSubmit((values) => {
    downloadMutation.mutate({
      path: API_ENDPOINTS.REPORTS.EXPENSE_BREAKDOWN,
      filenameBase: "expense-breakdown",
      format: values.format,
      params: {
        category: values.category === "ALL" ? undefined : values.category,
        driverId: values.driverId === "ALL" ? undefined : values.driverId,
        vehicleId: values.vehicleId === "ALL" ? undefined : values.vehicleId,
        from: values.from,
        to: values.to,
      },
    });
  });

  return (
    <ReportCard
      title="Expense Breakdown"
      description="Where money is going, by category."
      control={form.control}
      onSubmit={onSubmit}
      isSubmitting={downloadMutation.isPending}
      filenameBase="expense-breakdown"
    >
      <Field>
        <FieldLabel htmlFor="expense-breakdown-category">Category</FieldLabel>
        <Controller
          control={form.control}
          name="category"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="expense-breakdown-category" className="w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "ALL"
                      ? "All categories"
                      : categories.find((category) => category.id === value)?.name
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <div />

      <Field>
        <FieldLabel htmlFor="expense-breakdown-driver">Driver</FieldLabel>
        <Controller
          control={form.control}
          name="driverId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="expense-breakdown-driver" className="w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "ALL"
                      ? "All drivers"
                      : drivers.find((driver) => driver.id === value)?.fullName
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All drivers</SelectItem>
                {drivers.map((driver) => (
                  <SelectItem key={driver.id} value={driver.id}>
                    {driver.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="expense-breakdown-vehicle">Vehicle</FieldLabel>
        <Controller
          control={form.control}
          name="vehicleId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="expense-breakdown-vehicle" className="w-full">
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

      <Field data-invalid={!!form.formState.errors.from}>
        <FieldLabel htmlFor="expense-breakdown-from">From</FieldLabel>
        <Input id="expense-breakdown-from" type="date" {...form.register("from")} />
        <FieldError errors={[form.formState.errors.from]} />
      </Field>

      <Field data-invalid={!!form.formState.errors.to}>
        <FieldLabel htmlFor="expense-breakdown-to">To</FieldLabel>
        <Input id="expense-breakdown-to" type="date" {...form.register("to")} />
        <FieldError errors={[form.formState.errors.to]} />
      </Field>
    </ReportCard>
  );
}
