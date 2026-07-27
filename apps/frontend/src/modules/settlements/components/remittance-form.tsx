"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { remittanceFormSchema, type RemittanceFormValues } from "../schemas";

interface RemittanceFormProps {
  defaultValues?: Partial<RemittanceFormValues>;
  onSubmit: (values: RemittanceFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const EMPTY_DEFAULTS: RemittanceFormValues = {
  amount: "",
  description: "",
  entryDate: "",
};

export function RemittanceForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Add remittance",
}: RemittanceFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RemittanceFormValues>({
    resolver: zodResolver(remittanceFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const submit = handleSubmit(onSubmit);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.amount}>
            <FieldLabel htmlFor="amount">Amount</FieldLabel>
            <Input
              id="amount"
              inputMode="decimal"
              placeholder="e.g. 300 or -300"
              aria-invalid={!!errors.amount}
              {...register("amount")}
            />
            <FieldDescription>
              Positive = driver paid the company. Negative = company paid the driver.
            </FieldDescription>
            <FieldError errors={[errors.amount]} />
          </Field>

          <Field data-invalid={!!errors.entryDate}>
            <FieldLabel htmlFor="entryDate">Date</FieldLabel>
            <Input id="entryDate" type="date" {...register("entryDate")} />
            <FieldError errors={[errors.entryDate]} />
          </Field>
        </div>

        <Field data-invalid={!!errors.description}>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Input id="description" {...register("description")} />
          <FieldError errors={[errors.description]} />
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
