"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, SquarePenIcon, Trash2Icon } from "lucide-react";
import { format } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomTable } from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { useCreatePayable, useDeletePayable, useUpdatePayable } from "../hooks/use-payables";
import { PAYEE_TYPE_META } from "../constants";
import { PayableForm } from "./payable-form";
import type { PayableFormValues } from "../schemas";
import type { SettlementPayable } from "../types";

function formatDate(value: string): string {
  return format(new Date(value), "d MMM yyyy");
}

function formatCurrency(value: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value),
  );
}

function toFormDefaults(payable: SettlementPayable): PayableFormValues {
  return {
    categoryId: payable.categoryId,
    amount: payable.amount,
    payeeType: payable.payeeType,
    description: payable.description ?? "",
    entryDate: payable.entryDate.slice(0, 10),
  };
}

interface PayablesTableProps {
  settlementId: string;
  payables: SettlementPayable[];
  isEditable: boolean;
}

export function PayablesTable({ settlementId, payables, isEditable }: PayablesTableProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editingPayable, setEditingPayable] = useState<SettlementPayable | null>(null);

  const createMutation = useCreatePayable();
  const updateMutation = useUpdatePayable();
  const deleteMutation = useDeletePayable();

  function handleCreate(values: PayableFormValues) {
    createMutation.mutate({ settlementId, values }, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: PayableFormValues) {
    if (!editingPayable) return;
    updateMutation.mutate(
      { settlementId, payableId: editingPayable.id, values },
      { onSuccess: () => setEditingPayable(null) },
    );
  }

  function getRowActions(payable: SettlementPayable): TableAction[] {
    return [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingPayable(payable) },
      {
        label: "Remove",
        icon: Trash2Icon,
        variant: "destructive",
        separatorBefore: true,
        onClick: () => deleteMutation.mutate({ settlementId, payableId: payable.id }),
      },
    ];
  }

  const columns: ColumnDef<SettlementPayable>[] = [
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => row.original.category.name,
    },
    {
      accessorKey: "payeeType",
      header: "Payee",
      cell: ({ row }) => <Badge variant="outline">{PAYEE_TYPE_META[row.original.payeeType].label}</Badge>,
    },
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
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{formatCurrency(row.original.amount)}</span>
      ),
    },
    ...(isEditable
      ? [
          {
            id: "actions",
            cell: ({ row }: { row: { original: SettlementPayable } }) => (
              <div className="flex justify-end">
                <TableActions actions={getRowActions(row.original)} />
              </div>
            ),
          } satisfies ColumnDef<SettlementPayable>,
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-medium">Payables</h3>
        {isEditable && (
          <CustomDialog
            trigger={
              <Button type="button" size="sm">
                <PlusIcon />
                Add payable
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add payable"
            description="Add a payable line item to this settlement."
          >
            <PayableForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createMutation.isPending}
            />
          </CustomDialog>
        )}
      </div>

      <CustomTable
        columns={columns}
        data={payables}
        emptyMessage="No payables yet."
        getRowId={(row) => row.id}
        pageSize={5}
      />

      <CustomDialog
        open={!!editingPayable}
        onOpenChange={(open) => !open && setEditingPayable(null)}
        title="Edit payable"
      >
        {editingPayable && (
          <PayableForm
            defaultValues={toFormDefaults(editingPayable)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingPayable(null)}
            isSubmitting={updateMutation.isPending}
            submitLabel="Save changes"
          />
        )}
      </CustomDialog>
    </div>
  );
}
