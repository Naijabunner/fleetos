"use client";

import type { FormEvent, ReactNode } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REPORT_FORMAT_OPTIONS } from "../constants";
import type { ReportFormat } from "../types";

interface ReportCardProps<T extends FieldValues & { format: ReportFormat }> {
  title: string;
  description: string;
  control: Control<T>;
  onSubmit: (event?: FormEvent) => void;
  isSubmitting: boolean;
  filenameBase: string;
  children: ReactNode;
}

/**
 * Purely presentational — Card + field grid + the shared "Format" select +
 * submit button. Each report builds its own concrete `useForm<T>()` (with
 * its own zodResolver at a concrete, non-generic type) and passes the
 * result in; react-hook-form's resolver typing doesn't play well with an
 * unbounded generic `T` constructed inside a shared wrapper.
 */
export function ReportCard<T extends FieldValues & { format: ReportFormat }>({
  title,
  description,
  control,
  onSubmit,
  isSubmitting,
  filenameBase,
  children,
}: ReportCardProps<T>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {children}

            <Field>
              <FieldLabel htmlFor={`${filenameBase}-format`}>Format</FieldLabel>
              <Controller
                control={control}
                name={"format" as Path<T>}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={`${filenameBase}-format`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPORT_FORMAT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>

          <Button type="submit" disabled={isSubmitting} className="self-start">
            {isSubmitting ? "Generating…" : "Export"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
