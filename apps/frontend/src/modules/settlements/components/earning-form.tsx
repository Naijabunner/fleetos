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
import { earningFormSchema, type EarningFormValues } from "../schemas";

interface EarningFormProps {
  defaultValues?: Partial<EarningFormValues>;
  onSubmit: (values: EarningFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const EMPTY_DEFAULTS: EarningFormValues = {
  categoryId: "",
  amount: "",
  description: "",
  entryDate: "",
  tripCount: "",
};

export function EarningForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Add earning",
}: EarningFormProps) {
  const { data: categories = [] } = useCategories({ type: "EARNING", isActive: true });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EarningFormValues>({
    resolver: zodResolver(earningFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const submit = handleSubmit(onSubmit);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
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

          <Field data-invalid={!!errors.tripCount}>
            <FieldLabel htmlFor="tripCount">Trip count</FieldLabel>
            <Input
              id="tripCount"
              type="number"
              inputMode="numeric"
              aria-invalid={!!errors.tripCount}
              {...register("tripCount")}
            />
            <FieldError errors={[errors.tripCount]} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.entryDate}>
            <FieldLabel htmlFor="entryDate">Date</FieldLabel>
            <Input id="entryDate" type="date" {...register("entryDate")} />
            <FieldError errors={[errors.entryDate]} />
          </Field>

          <Field data-invalid={!!errors.description}>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <Input id="description" {...register("description")} />
            <FieldError errors={[errors.description]} />
          </Field>
        </div>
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
