"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDrivers } from "@/modules/drivers/hooks";
import { useVehicles } from "@/modules/vehicles/hooks";
import { API_ENDPOINTS } from "@/services";
import { useDownloadReport } from "../hooks";
import { ReportCard } from "./report-card";
import {
  outstandingBalancesFilterSchema,
  type OutstandingBalancesFilterValues,
} from "../schemas";

const DEFAULT_VALUES: OutstandingBalancesFilterValues = {
  driverId: "ALL",
  vehicleId: "ALL",
  overdueOnly: false,
  format: "csv",
};

export function OutstandingBalancesReport() {
  const { data: drivers = [] } = useDrivers();
  const { data: vehicles = [] } = useVehicles();
  const downloadMutation = useDownloadReport();

  const form = useForm<OutstandingBalancesFilterValues>({
    resolver: zodResolver(outstandingBalancesFilterSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = form.handleSubmit((values) => {
    downloadMutation.mutate({
      path: API_ENDPOINTS.REPORTS.OUTSTANDING_BALANCES,
      filenameBase: "outstanding-balances",
      format: values.format,
      params: {
        driverId: values.driverId === "ALL" ? undefined : values.driverId,
        vehicleId: values.vehicleId === "ALL" ? undefined : values.vehicleId,
        overdueOnly: values.overdueOnly ? "true" : undefined,
      },
    });
  });

  return (
    <ReportCard
      title="Outstanding Balances"
      description="Operational 'who owes what right now' view — one row per pending leg."
      control={form.control}
      onSubmit={onSubmit}
      isSubmitting={downloadMutation.isPending}
      filenameBase="outstanding-balances"
    >
      <Field>
        <FieldLabel htmlFor="outstanding-balances-driver">Driver</FieldLabel>
        <Controller
          control={form.control}
          name="driverId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="outstanding-balances-driver" className="w-full">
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
        <FieldLabel htmlFor="outstanding-balances-vehicle">Vehicle</FieldLabel>
        <Controller
          control={form.control}
          name="vehicleId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="outstanding-balances-vehicle" className="w-full">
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

      <Field orientation="horizontal">
        <Controller
          control={form.control}
          name="overdueOnly"
          render={({ field }) => (
            <Checkbox
              id="outstanding-balances-overdue"
              checked={!!field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <FieldLabel htmlFor="outstanding-balances-overdue" className="font-normal">
          Overdue only (submitted more than 7 days ago)
        </FieldLabel>
      </Field>
    </ReportCard>
  );
}
