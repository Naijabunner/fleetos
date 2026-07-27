import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createExpense, deleteExpense, updateExpense } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { ExpenseFormValues } from "../schemas";

export function useCreateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ settlementId, values }: { settlementId: string; values: ExpenseFormValues }) =>
      createExpense(settlementId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Expense added");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to add expense"));
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      settlementId,
      expenseId,
      values,
    }: {
      settlementId: string;
      expenseId: string;
      values: Partial<ExpenseFormValues>;
    }) => updateExpense(settlementId, expenseId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Expense updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update expense"));
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ settlementId, expenseId }: { settlementId: string; expenseId: string }) =>
      deleteExpense(settlementId, expenseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Expense removed");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to remove expense"));
    },
  });
}
