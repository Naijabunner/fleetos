"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VEHICLE_OWNERSHIP_META } from "../constants";
import { vehicleFormSchema, type VehicleFormValues } from "../schemas";
import type { VehicleOwnershipType } from "../types";

interface VehicleFormProps {
  defaultValues?: Partial<VehicleFormValues>;
  onSubmit: (values: VehicleFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const EMPTY_DEFAULTS: VehicleFormValues = {
  plateNumber: "",
  make: "",
  model: "",
  year: String(new Date().getFullYear()),
  color: "",
  vin: "",
  ownershipType: "COMPANY_OWNED",
  currentOdometer: "",
};

const OWNERSHIP_OPTIONS = Object.entries(VEHICLE_OWNERSHIP_META) as Array<
  [VehicleOwnershipType, { label: string }]
>;

export function VehicleForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Save vehicle",
}: VehicleFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const submit = handleSubmit(onSubmit);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.plateNumber}>
            <FieldLabel htmlFor="plateNumber">Plate number</FieldLabel>
            <Input
              id="plateNumber"
              aria-invalid={!!errors.plateNumber}
              {...register("plateNumber")}
            />
            <FieldError errors={[errors.plateNumber]} />
          </Field>

          <Field data-invalid={!!errors.vin}>
            <FieldLabel htmlFor="vin">VIN / chassis number</FieldLabel>
            <Input id="vin" aria-invalid={!!errors.vin} {...register("vin")} />
            <FieldError errors={[errors.vin]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.make}>
            <FieldLabel htmlFor="make">Make</FieldLabel>
            <Input id="make" aria-invalid={!!errors.make} {...register("make")} />
            <FieldError errors={[errors.make]} />
          </Field>

          <Field data-invalid={!!errors.model}>
            <FieldLabel htmlFor="model">Model</FieldLabel>
            <Input id="model" aria-invalid={!!errors.model} {...register("model")} />
            <FieldError errors={[errors.model]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.year}>
            <FieldLabel htmlFor="year">Year</FieldLabel>
            <Input
              id="year"
              type="number"
              aria-invalid={!!errors.year}
              {...register("year")}
            />
            <FieldError errors={[errors.year]} />
          </Field>

          <Field data-invalid={!!errors.color}>
            <FieldLabel htmlFor="color">Color</FieldLabel>
            <Input id="color" aria-invalid={!!errors.color} {...register("color")} />
            <FieldError errors={[errors.color]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.ownershipType}>
            <FieldLabel htmlFor="ownershipType">Ownership type</FieldLabel>
            <Controller
              control={control}
              name="ownershipType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="ownershipType" className="w-full">
                    <SelectValue placeholder="Select ownership type" />
                  </SelectTrigger>
                  <SelectContent>
                    {OWNERSHIP_OPTIONS.map(([value, meta]) => (
                      <SelectItem key={value} value={value}>
                        {meta.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.ownershipType]} />
          </Field>

          <Field data-invalid={!!errors.currentOdometer}>
            <FieldLabel htmlFor="currentOdometer">Current odometer</FieldLabel>
            <Input
              id="currentOdometer"
              type="number"
              aria-invalid={!!errors.currentOdometer}
              {...register("currentOdometer")}
            />
            <FieldError errors={[errors.currentOdometer]} />
          </Field>
        </div>
      </FieldGroup>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
