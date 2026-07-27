"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, SquarePenIcon, Trash2Icon } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { CustomTable } from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { useCreateExpense, useDeleteExpense, useUpdateExpense } from "../hooks/use-expenses";
import { ExpenseForm } from "./expense-form";
import type { ExpenseFormValues } from "../schemas";
import type { SettlementExpense } from "../types";

function formatDate(value: string): string {
  return format(new Date(value), "d MMM yyyy");
}

function formatCurrency(value: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value),
  );
}

function toFormDefaults(expense: SettlementExpense): ExpenseFormValues {
  return {
    categoryId: expense.categoryId,
    amount: expense.amount,
    description: expense.description ?? "",
    entryDate: expense.entryDate.slice(0, 10),
  };
}

interface ExpensesTableProps {
  settlementId: string;
  expenses: SettlementExpense[];
  isEditable: boolean;
}

export function ExpensesTable({ settlementId, expenses, isEditable }: ExpensesTableProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<SettlementExpense | null>(null);

  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();
  const deleteMutation = useDeleteExpense();

  function handleCreate(values: ExpenseFormValues) {
    createMutation.mutate({ settlementId, values }, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: ExpenseFormValues) {
    if (!editingExpense) return;
    updateMutation.mutate(
      { settlementId, expenseId: editingExpense.id, values },
      { onSuccess: () => setEditingExpense(null) },
    );
  }

  function getRowActions(expense: SettlementExpense): TableAction[] {
    return [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingExpense(expense) },
      {
        label: "Remove",
        icon: Trash2Icon,
        variant: "destructive",
        separatorBefore: true,
        onClick: () => deleteMutation.mutate({ settlementId, expenseId: expense.id }),
      },
    ];
  }

  const columns: ColumnDef<SettlementExpense>[] = [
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
            cell: ({ row }: { row: { original: SettlementExpense } }) => (
              <div className="flex justify-end">
                <TableActions actions={getRowActions(row.original)} />
              </div>
            ),
          } satisfies ColumnDef<SettlementExpense>,
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-medium">Expenses</h3>
        {isEditable && (
          <CustomDialog
            trigger={
              <Button type="button" size="sm">
                <PlusIcon />
                Add expense
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add expense"
            description="Add an expense line item to this settlement."
          >
            <ExpenseForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createMutation.isPending}
            />
          </CustomDialog>
        )}
      </div>

      <CustomTable
        columns={columns}
        data={expenses}
        emptyMessage="No expenses yet."
        getRowId={(row) => row.id}
        pageSize={5}
      />

      <CustomDialog
        open={!!editingExpense}
        onOpenChange={(open) => !open && setEditingExpense(null)}
        title="Edit expense"
      >
        {editingExpense && (
          <ExpenseForm
            defaultValues={toFormDefaults(editingExpense)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingExpense(null)}
            isSubmitting={updateMutation.isPending}
            submitLabel="Save changes"
          />
        )}
      </CustomDialog>
    </div>
  );
}
