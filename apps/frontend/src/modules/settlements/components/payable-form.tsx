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
import { useCategories } from "@/modules/categories/hooks";
import { PAYEE_TYPE_META } from "../constants";
import { payableFormSchema, type PayableFormValues } from "../schemas";
import type { PayeeType } from "../types";

interface PayableFormProps {
  defaultValues?: Partial<PayableFormValues>;
  onSubmit: (values: PayableFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const EMPTY_DEFAULTS: PayableFormValues = {
  categoryId: "",
  amount: "",
  payeeType: "DRIVER",
  description: "",
  entryDate: "",
};

const PAYEE_TYPE_OPTIONS = Object.entries(PAYEE_TYPE_META) as Array<
  [PayeeType, { label: string }]
>;

export function PayableForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Add payable",
}: PayableFormProps) {
  const { data: categories = [] } = useCategories({ type: "PAYABLE", isActive: true });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PayableFormValues>({
    resolver: zodResolver(payableFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const submit = handleSubmit(onSubmit);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.categoryId}>
            <FieldLabel htmlFor="categoryId">Category</FieldLabel>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="categoryId" className="w-full">
                    <SelectValue placeholder="Select category">
                      {(value: string) =>
                        categories.find((category) => category.id === value)?.name
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.categoryId]} />
          </Field>

          <Field data-invalid={!!errors.payeeType}>
            <FieldLabel htmlFor="payeeType">Payee</FieldLabel>
            <Controller
              control={control}
              name="payeeType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="payeeType" className="w-full">
                    <SelectValue placeholder="Select payee">
                      {(value: PayeeType) => PAYEE_TYPE_META[value]?.label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {PAYEE_TYPE_OPTIONS.map(([value, meta]) => (
                      <SelectItem key={value} value={value}>
                        {meta.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.payeeType]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.amount}>
            <FieldLabel htmlFor="amount">Amount</FieldLabel>
            <Input
              id="amount"
              inputMode="decimal"
              aria-invalid={!!errors.amount}
              {...register("amount")}
            />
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
