"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDrivers } from "@/modules/drivers/hooks";
import { useVehicles } from "@/modules/vehicles/hooks";
import { settlementFormSchema, type SettlementFormValues } from "../schemas";

interface SettlementFormProps {
  defaultValues?: Partial<SettlementFormValues>;
  onSubmit: (values: SettlementFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const EMPTY_DEFAULTS: SettlementFormValues = {
  driverId: "",
  vehicleId: "",
  periodStart: "",
  periodEnd: "",
  notes: "",
};

export function SettlementForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Create settlement",
}: SettlementFormProps) {
  const { data: drivers = [] } = useDrivers();
  const { data: vehicles = [] } = useVehicles();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SettlementFormValues>({
    resolver: zodResolver(settlementFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const submit = handleSubmit(onSubmit);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.driverId}>
            <FieldLabel htmlFor="driverId">Driver</FieldLabel>
            <Controller
              control={control}
              name="driverId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="driverId" className="w-full">
                    <SelectValue placeholder="Select driver">
                      {(value: string) =>
                        drivers.find((driver) => driver.id === value)?.fullName
                      }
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
            <FieldError errors={[errors.driverId]} />
          </Field>

          <Field data-invalid={!!errors.vehicleId}>
            <FieldLabel htmlFor="vehicleId">Vehicle</FieldLabel>
            <Controller
              control={control}
              name="vehicleId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="vehicleId" className="w-full">
                    <SelectValue placeholder="Select vehicle">
                      {(value: string) =>
                        vehicles.find((vehicle) => vehicle.id === value)?.plateNumber
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.plateNumber}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.vehicleId]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.periodStart}>
            <FieldLabel htmlFor="periodStart">Period start</FieldLabel>
            <Input
              id="periodStart"
              type="date"
              aria-invalid={!!errors.periodStart}
              {...register("periodStart")}
            />
            <FieldError errors={[errors.periodStart]} />
          </Field>

          <Field data-invalid={!!errors.periodEnd}>
            <FieldLabel htmlFor="periodEnd">Period end</FieldLabel>
            <Input
              id="periodEnd"
              type="date"
              aria-invalid={!!errors.periodEnd}
              {...register("periodEnd")}
            />
            <FieldError errors={[errors.periodEnd]} />
          </Field>
        </div>

        <Field data-invalid={!!errors.notes}>
          <FieldLabel htmlFor="notes">Notes</FieldLabel>
          <Textarea id="notes" rows={2} {...register("notes")} />
          <FieldError errors={[errors.notes]} />
        </Field>
      </FieldGroup>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
