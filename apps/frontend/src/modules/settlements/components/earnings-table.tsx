"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, SquarePenIcon, Trash2Icon } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { CustomTable } from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { useCreateEarning, useDeleteEarning, useUpdateEarning } from "../hooks/use-earnings";
import { EarningForm } from "./earning-form";
import type { EarningFormValues } from "../schemas";
import type { SettlementEarning } from "../types";

function formatDate(value: string): string {
  return format(new Date(value), "d MMM yyyy");
}

function formatCurrency(value: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value),
  );
}

function toFormDefaults(earning: SettlementEarning): EarningFormValues {
  return {
    categoryId: earning.categoryId,
    amount: earning.amount,
    description: earning.description ?? "",
    entryDate: earning.entryDate.slice(0, 10),
    tripCount: earning.tripCount?.toString() ?? "",
  };
}

interface EarningsTableProps {
  settlementId: string;
  earnings: SettlementEarning[];
  isEditable: boolean;
}

export function EarningsTable({ settlementId, earnings, isEditable }: EarningsTableProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editingEarning, setEditingEarning] = useState<SettlementEarning | null>(null);

  const createMutation = useCreateEarning();
  const updateMutation = useUpdateEarning();
  const deleteMutation = useDeleteEarning();

  function handleCreate(values: EarningFormValues) {
    createMutation.mutate({ settlementId, values }, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: EarningFormValues) {
    if (!editingEarning) return;
    updateMutation.mutate(
      { settlementId, earningId: editingEarning.id, values },
      { onSuccess: () => setEditingEarning(null) },
    );
  }

  function getRowActions(earning: SettlementEarning): TableAction[] {
    return [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingEarning(earning) },
      {
        label: "Remove",
        icon: Trash2Icon,
        variant: "destructive",
        separatorBefore: true,
        onClick: () => deleteMutation.mutate({ settlementId, earningId: earning.id }),
      },
    ];
  }

  const columns: ColumnDef<SettlementEarning>[] = [
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => row.original.category.name,
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) =>
        row.original.description || <span className="text-muted-foreground">—</span>,
    },
    {
      accessorKey: "tripCount",
      header: "Trips",
      cell: ({ row }) => row.original.tripCount ?? "—",
    },
    {
      accessorKey: "entryDate",
      header: "Date",
      cell: ({ row }) => formatDate(row.original.entryDate),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{formatCurrency(row.original.amount)}</span>
      ),
    },
    ...(isEditable
      ? [
          {
            id: "actions",
            cell: ({ row }: { row: { original: SettlementEarning } }) => (
              <div className="flex justify-end">
                <TableActions actions={getRowActions(row.original)} />
              </div>
            ),
          } satisfies ColumnDef<SettlementEarning>,
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-medium">Earnings</h3>
        {isEditable && (
          <CustomDialog
            trigger={
              <Button type="button" size="sm">
                <PlusIcon />
                Add earning
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add earning"
            description="Add an earning line item to this settlement."
          >
            <EarningForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createMutation.isPending}
            />
          </CustomDialog>
        )}
      </div>

      <CustomTable
        columns={columns}
        data={earnings}
        emptyMessage="No earnings yet."
        getRowId={(row) => row.id}
        pageSize={5}
      />

      <CustomDialog
        open={!!editingEarning}
        onOpenChange={(open) => !open && setEditingEarning(null)}
        title="Edit earning"
      >
        {editingEarning && (
          <EarningForm
            defaultValues={toFormDefaults(editingEarning)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingEarning(null)}
            isSubmitting={updateMutation.isPending}
            submitLabel="Save changes"
          />
        )}
      </CustomDialog>
    </div>
  );
}
