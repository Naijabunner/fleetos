"use client";

import { useState } from "react";
import { format } from "date-fns";
import { BadgeCheckIcon, CircleDollarSignIcon, SquarePenIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CustomDialog } from "@/components/custom-dialog";
import {
  useCollectSettlement,
  usePaySettlement,
  useSubmitSettlement,
  useVoidSettlement,
} from "../hooks/use-settlement-actions";
import { useUpdateSettlement } from "../hooks/use-update-settlement";
import { SettlementForm } from "./settlement-form";
import { PayableStatusBadge, RemittanceStatusBadge, SettlementStatusBadge } from "./status-badges";
import { VoidDialog } from "./void-dialog";
import type { SettlementFormValues, VoidFormValues } from "../schemas";
import type { SettlementDetail } from "../types";

function formatDate(value: string): string {
  return format(new Date(value), "d MMM yyyy");
}

function formatCurrency(value: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value),
  );
}

function toFormDefaults(settlement: SettlementDetail): SettlementFormValues {
  return {
    driverId: settlement.driverId,
    vehicleId: settlement.vehicleId,
    periodStart: settlement.periodStart.slice(0, 10),
    periodEnd: settlement.periodEnd.slice(0, 10),
    notes: settlement.notes ?? "",
  };
}

export function SettlementSummary({ settlement }: { settlement: SettlementDetail }) {
  const [editOpen, setEditOpen] = useState(false);
  const [voidOpen, setVoidOpen] = useState(false);

  const updateSettlementMutation = useUpdateSettlement();
  const submitMutation = useSubmitSettlement();
  const collectMutation = useCollectSettlement();
  const payMutation = usePaySettlement();
  const voidMutation = useVoidSettlement();

  const isDraft = settlement.status === "DRAFT";
  const isSubmitted = settlement.status === "SUBMITTED";
  const canVoid = settlement.status !== "VOID" && !settlement.isCompleted;

  function handleUpdate(values: SettlementFormValues) {
    updateSettlementMutation.mutate(
      { id: settlement.id, values },
      { onSuccess: () => setEditOpen(false) },
    );
  }

  function handleVoid(values: VoidFormValues) {
    voidMutation.mutate(
      { id: settlement.id, voidReason: values.voidReason },
      { onSuccess: () => setVoidOpen(false) },
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-xl">
            {settlement.driver.fullName} · {settlement.vehicle.plateNumber}
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDate(settlement.periodStart)} – {formatDate(settlement.periodEnd)}
          </p>
          {settlement.notes && (
            <p className="mt-2 text-sm text-muted-foreground">{settlement.notes}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <SettlementStatusBadge status={settlement.status} />
          <RemittanceStatusBadge status={settlement.remittanceStatus} />
          <PayableStatusBadge status={settlement.payableStatus} />
          {settlement.isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
              <BadgeCheckIcon className="size-3.5" />
              Completed
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatTile label="Gross earnings" value={formatCurrency(settlement.grossEarnings)} />
          <StatTile label="Expenses" value={formatCurrency(settlement.totalExpenses)} />
          <StatTile label="Payables" value={formatCurrency(settlement.totalPayables)} />
          <StatTile label="Remittance" value={formatCurrency(settlement.totalRemittance)} />
          <StatTile
            label="Net balance"
            value={formatCurrency(settlement.netBalance)}
            emphasize
          />
        </div>

        {settlement.status === "VOID" && settlement.voidReason && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            Voided: {settlement.voidReason}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {isDraft && (
            <Button type="button" variant="outline" onClick={() => setEditOpen(true)}>
              <SquarePenIcon />
              Edit
            </Button>
          )}
          {isDraft && (
            <Button
              type="button"
              onClick={() => submitMutation.mutate(settlement.id)}
              disabled={submitMutation.isPending}
            >
              Submit
            </Button>
          )}
          {isSubmitted && settlement.remittanceStatus === "PENDING" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => collectMutation.mutate(settlement.id)}
              disabled={collectMutation.isPending}
            >
              <CircleDollarSignIcon />
              Mark remittance collected
            </Button>
          )}
          {isSubmitted && settlement.payableStatus === "PENDING" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => payMutation.mutate(settlement.id)}
              disabled={payMutation.isPending}
            >
              <CircleDollarSignIcon />
              Mark payables paid
            </Button>
          )}
          {canVoid && (
            <Button type="button" variant="destructive" onClick={() => setVoidOpen(true)}>
              Void
            </Button>
          )}
        </div>
      </CardContent>

      <CustomDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit settlement"
        description="Only available while this settlement is a draft."
      >
        <SettlementForm
          defaultValues={toFormDefaults(settlement)}
          onSubmit={handleUpdate}
          onCancel={() => setEditOpen(false)}
          isSubmitting={updateSettlementMutation.isPending}
          submitLabel="Save changes"
        />
      </CustomDialog>

      <VoidDialog
        open={voidOpen}
        onOpenChange={setVoidOpen}
        onSubmit={handleVoid}
        isSubmitting={voidMutation.isPending}
      />
    </Card>
  );
}

function StatTile({
  label,
  value,
  emphasize = false,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={emphasize ? "text-lg font-semibold text-foreground" : "text-base font-medium text-foreground"}>
        {value}
      </p>
    </div>
  );
}
