"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, SquarePenIcon, Trash2Icon } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { CustomTable } from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import {
  useCreateRemittance,
  useDeleteRemittance,
  useUpdateRemittance,
} from "../hooks/use-remittances";
import { RemittanceForm } from "./remittance-form";
import type { RemittanceFormValues } from "../schemas";
import type { SettlementRemittance } from "../types";

function formatDate(value: string): string {
  return format(new Date(value), "d MMM yyyy");
}

function formatCurrency(value: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value),
  );
}

function toFormDefaults(remittance: SettlementRemittance): RemittanceFormValues {
  return {
    amount: remittance.amount,
    description: remittance.description ?? "",
    entryDate: remittance.entryDate.slice(0, 10),
  };
}

interface RemittancesTableProps {
  settlementId: string;
  remittances: SettlementRemittance[];
  isEditable: boolean;
}

export function RemittancesTable({
  settlementId,
  remittances,
  isEditable,
}: RemittancesTableProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editingRemittance, setEditingRemittance] = useState<SettlementRemittance | null>(null);

  const createMutation = useCreateRemittance();
  const updateMutation = useUpdateRemittance();
  const deleteMutation = useDeleteRemittance();

  function handleCreate(values: RemittanceFormValues) {
    createMutation.mutate({ settlementId, values }, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: RemittanceFormValues) {
    if (!editingRemittance) return;
    updateMutation.mutate(
      { settlementId, remittanceId: editingRemittance.id, values },
      { onSuccess: () => setEditingRemittance(null) },
    );
  }

  function getRowActions(remittance: SettlementRemittance): TableAction[] {
    return [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingRemittance(remittance) },
      {
        label: "Remove",
        icon: Trash2Icon,
        variant: "destructive",
        separatorBefore: true,
        onClick: () => deleteMutation.mutate({ settlementId, remittanceId: remittance.id }),
      },
    ];
  }

  const columns: ColumnDef<SettlementRemittance>[] = [
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) =>
        row.original.description || <span className="text-muted-foreground">—</span>,
    },
    {
      accessorKey: "entryDate",
      header: "Date",
      cell: ({ row }) => formatDate(row.original.entryDate),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => {
        const amount = Number(row.original.amount);
        return (
          <span
            className={
              amount < 0 ? "font-medium text-destructive" : "font-medium text-foreground"
            }
          >
            {formatCurrency(row.original.amount)}
          </span>
        );
      },
    },
    ...(isEditable
      ? [
          {
            id: "actions",
            cell: ({ row }: { row: { original: SettlementRemittance } }) => (
              <div className="flex justify-end">
                <TableActions actions={getRowActions(row.original)} />
              </div>
            ),
          } satisfies ColumnDef<SettlementRemittance>,
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-medium">Remittances</h3>
        {isEditable && (
          <CustomDialog
            trigger={
              <Button type="button" size="sm">
                <PlusIcon />
                Add remittance
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add remittance"
            description="Positive = driver paid the company. Negative = company paid the driver."
          >
            <RemittanceForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createMutation.isPending}
            />
          </CustomDialog>
        )}
      </div>

      <CustomTable
        columns={columns}
        data={remittances}
        emptyMessage="No remittances yet."
        getRowId={(row) => row.id}
        pageSize={5}
      />

      <CustomDialog
        open={!!editingRemittance}
        onOpenChange={(open) => !open && setEditingRemittance(null)}
        title="Edit remittance"
      >
        {editingRemittance && (
          <RemittanceForm
            defaultValues={toFormDefaults(editingRemittance)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingRemittance(null)}
            isSubmitting={updateMutation.isPending}
            submitLabel="Save changes"
          />
        )}
      </CustomDialog>
    </div>
  );
}
