"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { driverFormSchema, type DriverFormValues } from "../schemas";

interface DriverFormProps {
  defaultValues?: Partial<DriverFormValues>;
  onSubmit: (values: DriverFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const EMPTY_DEFAULTS: DriverFormValues = {
  fullName: "",
  phone: "",
  email: "",
  licenseNumber: "",
  licenseExpiry: "",
  dateOfBirth: "",
  address: "",
  emergencyContact: "",
};

export function DriverForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Save driver",
}: DriverFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DriverFormValues>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const submit = handleSubmit(onSubmit);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <Field data-invalid={!!errors.fullName}>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input
            id="fullName"
            autoComplete="name"
            aria-invalid={!!errors.fullName}
            {...register("fullName")}
          />
          <FieldError errors={[errors.fullName]} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.phone}>
            <FieldLabel htmlFor="phone">Phone</FieldLabel>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
            <FieldError errors={[errors.phone]} />
          </Field>

          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.licenseNumber}>
            <FieldLabel htmlFor="licenseNumber">License number</FieldLabel>
            <Input id="licenseNumber" {...register("licenseNumber")} />
            <FieldError errors={[errors.licenseNumber]} />
          </Field>

          <Field data-invalid={!!errors.licenseExpiry}>
            <FieldLabel htmlFor="licenseExpiry">License expiry</FieldLabel>
            <Input id="licenseExpiry" type="date" {...register("licenseExpiry")} />
            <FieldError errors={[errors.licenseExpiry]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.dateOfBirth}>
            <FieldLabel htmlFor="dateOfBirth">Date of birth</FieldLabel>
            <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
            <FieldError errors={[errors.dateOfBirth]} />
          </Field>

          <Field data-invalid={!!errors.emergencyContact}>
            <FieldLabel htmlFor="emergencyContact">Emergency contact</FieldLabel>
            <Input id="emergencyContact" {...register("emergencyContact")} />
            <FieldError errors={[errors.emergencyContact]} />
          </Field>
        </div>

        <Field data-invalid={!!errors.address}>
          <FieldLabel htmlFor="address">Address</FieldLabel>
          <Textarea id="address" rows={2} {...register("address")} />
          <FieldError errors={[errors.address]} />
        </Field>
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
