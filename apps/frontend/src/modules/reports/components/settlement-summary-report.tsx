"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Input } from "@/components/ui/input";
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
import {
  PAYABLE_STATUS_META,
  REMITTANCE_STATUS_META,
  SETTLEMENT_STATUS_META,
} from "@/modules/settlements/constants";
import { API_ENDPOINTS } from "@/services";
import { useDownloadReport } from "../hooks";
import { ReportCard } from "./report-card";
import { settlementSummaryFilterSchema, type SettlementSummaryFilterValues } from "../schemas";

const DEFAULT_VALUES: SettlementSummaryFilterValues = {
  driverId: "ALL",
  vehicleId: "ALL",
  from: "",
  to: "",
  status: undefined,
  remittanceStatus: undefined,
  payableStatus: undefined,
  format: "csv",
};

export function SettlementSummaryReport() {
  const { data: drivers = [] } = useDrivers();
  const { data: vehicles = [] } = useVehicles();
  const downloadMutation = useDownloadReport();

  const form = useForm<SettlementSummaryFilterValues>({
    resolver: zodResolver(settlementSummaryFilterSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = form.handleSubmit((values) => {
    downloadMutation.mutate({
      path: API_ENDPOINTS.REPORTS.SETTLEMENT_SUMMARY,
      filenameBase: "settlement-summary",
      format: values.format,
      params: {
        driverId: values.driverId === "ALL" ? undefined : values.driverId,
        vehicleId: values.vehicleId === "ALL" ? undefined : values.vehicleId,
        from: values.from,
        to: values.to,
        status: values.status,
        remittanceStatus: values.remittanceStatus,
        payableStatus: values.payableStatus,
      },
    });
  });

  return (
    <ReportCard
      title="Settlement Summary"
      description="Every settlement matching the filters below — the general-purpose report."
      control={form.control}
      onSubmit={onSubmit}
      isSubmitting={downloadMutation.isPending}
      filenameBase="settlement-summary"
    >
      <Field>
        <FieldLabel htmlFor="settlement-summary-driver">Driver</FieldLabel>
        <Controller
          control={form.control}
          name="driverId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="settlement-summary-driver" className="w-full">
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
        <FieldLabel htmlFor="settlement-summary-vehicle">Vehicle</FieldLabel>
        <Controller
          control={form.control}
          name="vehicleId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="settlement-summary-vehicle" className="w-full">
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
        <FieldLabel htmlFor="settlement-summary-from">From</FieldLabel>
        <Input id="settlement-summary-from" type="date" {...form.register("from")} />
      </Field>

      <Field data-invalid={!!form.formState.errors.to}>
        <FieldLabel htmlFor="settlement-summary-to">To</FieldLabel>
        <Input id="settlement-summary-to" type="date" {...form.register("to")} />
      </Field>

      <Field>
        <FieldLabel htmlFor="settlement-summary-status">Status</FieldLabel>
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <Select
              value={field.value ?? "ALL"}
              onValueChange={(value) => field.onChange(value === "ALL" ? undefined : value)}
            >
              <SelectTrigger id="settlement-summary-status" className="w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "ALL"
                      ? "Any status"
                      : SETTLEMENT_STATUS_META[value as keyof typeof SETTLEMENT_STATUS_META]
                          ?.label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Any status</SelectItem>
                {Object.entries(SETTLEMENT_STATUS_META).map(([value, meta]) => (
                  <SelectItem key={value} value={value}>
                    {meta.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="settlement-summary-remittance-status">
          Remittance status
        </FieldLabel>
        <Controller
          control={form.control}
          name="remittanceStatus"
          render={({ field }) => (
            <Select
              value={field.value ?? "ALL"}
              onValueChange={(value) => field.onChange(value === "ALL" ? undefined : value)}
            >
              <SelectTrigger id="settlement-summary-remittance-status" className="w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "ALL"
                      ? "Any"
                      : REMITTANCE_STATUS_META[value as keyof typeof REMITTANCE_STATUS_META]
                          ?.label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Any</SelectItem>
                {Object.entries(REMITTANCE_STATUS_META).map(([value, meta]) => (
                  <SelectItem key={value} value={value}>
                    {meta.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="settlement-summary-payable-status">Payable status</FieldLabel>
        <Controller
          control={form.control}
          name="payableStatus"
          render={({ field }) => (
            <Select
              value={field.value ?? "ALL"}
              onValueChange={(value) => field.onChange(value === "ALL" ? undefined : value)}
            >
              <SelectTrigger id="settlement-summary-payable-status" className="w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "ALL"
                      ? "Any"
                      : PAYABLE_STATUS_META[value as keyof typeof PAYABLE_STATUS_META]?.label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Any</SelectItem>
                {Object.entries(PAYABLE_STATUS_META).map(([value, meta]) => (
                  <SelectItem key={value} value={value}>
                    {meta.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>
    </ReportCard>
  );
}
