import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createPayable, deletePayable, updatePayable } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { PayableFormValues } from "../schemas";

export function useCreatePayable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ settlementId, values }: { settlementId: string; values: PayableFormValues }) =>
      createPayable(settlementId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Payable added");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to add payable"));
    },
  });
}

export function useUpdatePayable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      settlementId,
      payableId,
      values,
    }: {
      settlementId: string;
      payableId: string;
      values: Partial<PayableFormValues>;
    }) => updatePayable(settlementId, payableId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Payable updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update payable"));
    },
  });
}

export function useDeletePayable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ settlementId, payableId }: { settlementId: string; payableId: string }) =>
      deletePayable(settlementId, payableId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Payable removed");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to remove payable"));
    },
  });
}
