"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { EyeIcon, PlusIcon } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  CustomTable,
  createSelectionColumn,
  SortableColumnHeader,
} from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { useCreateSettlement } from "../hooks/use-create-settlement";
import { useSettlements } from "../hooks/use-settlements";
import { SettlementForm } from "./settlement-form";
import {
  PayableStatusBadge,
  RemittanceStatusBadge,
  SettlementStatusBadge,
} from "./status-badges";
import type { SettlementFormValues } from "../schemas";
import type { Settlement } from "../types";

function formatDate(value: string): string {
  return format(new Date(value), "d MMM yyyy");
}

function formatCurrency(value: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value),
  );
}

export function SettlementTable() {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);

  const { data: settlements = [], isLoading } = useSettlements();
  const createSettlementMutation = useCreateSettlement();

  function handleCreate(values: SettlementFormValues) {
    createSettlementMutation.mutate(values, {
      onSuccess: (settlement) => {
        setAddOpen(false);
        router.push(`/settlements/${settlement.id}`);
      },
    });
  }

  function getRowActions(settlement: Settlement): TableAction[] {
    return [
      {
        label: "View",
        icon: EyeIcon,
        onClick: () => router.push(`/settlements/${settlement.id}`),
      },
    ];
  }

  const columns: ColumnDef<Settlement>[] = [
    createSelectionColumn<Settlement>(),
    {
      accessorKey: "driver",
      header: "Driver",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-foreground">{row.original.driver.fullName}</p>
          <p className="text-xs text-muted-foreground">{row.original.vehicle.plateNumber}</p>
        </div>
      ),
    },
    {
      id: "period",
      header: ({ column }) => <SortableColumnHeader column={column} title="Period" />,
      accessorFn: (row) => row.periodStart,
      cell: ({ row }) => (
        <span>
          {formatDate(row.original.periodStart)} – {formatDate(row.original.periodEnd)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <SettlementStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "remittanceStatus",
      header: "Remittance",
      cell: ({ row }) => <RemittanceStatusBadge status={row.original.remittanceStatus} />,
    },
    {
      accessorKey: "payableStatus",
      header: "Payables",
      cell: ({ row }) => <PayableStatusBadge status={row.original.payableStatus} />,
    },
    {
      accessorKey: "netBalance",
      header: ({ column }) => <SortableColumnHeader column={column} title="Net balance" />,
      cell: ({ row }) => (
        <span className="font-medium text-foreground">
          {formatCurrency(row.original.netBalance)}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <TableActions actions={getRowActions(row.original)} />
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-heading text-lg font-medium">Settlements</h2>

        <CustomDialog
          trigger={
            <Button type="button">
              <PlusIcon />
              New settlement
            </Button>
          }
          open={addOpen}
          onOpenChange={setAddOpen}
          title="New settlement"
          description="Start a new driver settlement for a period. It's created as a draft."
        >
          <SettlementForm
            onSubmit={handleCreate}
            onCancel={() => setAddOpen(false)}
            isSubmitting={createSettlementMutation.isPending}
          />
        </CustomDialog>
      </div>

      <CustomTable
        columns={columns}
        data={settlements}
        isLoading={isLoading}
        emptyMessage="No settlements yet."
        getRowId={(row) => row.id}
      />
    </div>
  );
}
