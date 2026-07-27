"use client";

import { Controller } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDrivers } from "@/modules/drivers/hooks";
import { useUsers } from "@/modules/users/hooks";
import { API_ENDPOINTS } from "@/services";
import { ReportCard } from "./report-card";
import { voidAuditFilterSchema, type VoidAuditFilterValues } from "../schemas";

const DEFAULT_VALUES: VoidAuditFilterValues = {
  driverId: "ALL",
  actor: "ALL",
  from: "",
  to: "",
  format: "csv",
};

export function VoidAuditReport() {
  const { data: drivers = [] } = useDrivers();
  const { data: users = [] } = useUsers();

  return (
    <ReportCard
      title="Void / Audit"
      description="Compliance oversight of corrections — every voided settlement, who voided it, and why."
      schema={voidAuditFilterSchema}
      defaultValues={DEFAULT_VALUES}
      path={API_ENDPOINTS.REPORTS.VOID_AUDIT}
      filenameBase="void-audit"
      buildParams={(values) => ({
        driverId: values.driverId === "ALL" ? undefined : values.driverId,
        actor: values.actor === "ALL" ? undefined : values.actor,
        from: values.from,
        to: values.to,
      })}
    >
      {(form) => (
        <>
          <Field>
            <FieldLabel htmlFor="void-audit-driver">Driver</FieldLabel>
            <Controller
              control={form.control}
              name="driverId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="void-audit-driver" className="w-full">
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
            <FieldLabel htmlFor="void-audit-actor">Voided by</FieldLabel>
            <Controller
              control={form.control}
              name="actor"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="void-audit-actor" className="w-full">
                    <SelectValue>
                      {(value: string) =>
                        value === "ALL"
                          ? "Anyone"
                          : users.find((user) => user.id === value)?.email
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Anyone</SelectItem>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>

          <Field data-invalid={!!form.formState.errors.from}>
            <FieldLabel htmlFor="void-audit-from">From</FieldLabel>
            <Input id="void-audit-from" type="date" {...form.register("from")} />
            <FieldError errors={[form.formState.errors.from]} />
          </Field>

          <Field data-invalid={!!form.formState.errors.to}>
            <FieldLabel htmlFor="void-audit-to">To</FieldLabel>
            <Input id="void-audit-to" type="date" {...form.register("to")} />
            <FieldError errors={[form.formState.errors.to]} />
          </Field>
        </>
      )}
    </ReportCard>
  );
}
