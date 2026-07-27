import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createRemittance, deleteRemittance, updateRemittance } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { RemittanceFormValues } from "../schemas";

export function useCreateRemittance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      settlementId,
      values,
    }: {
      settlementId: string;
      values: RemittanceFormValues;
    }) => createRemittance(settlementId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Remittance added");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to add remittance"));
    },
  });
}

export function useUpdateRemittance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      settlementId,
      remittanceId,
      values,
    }: {
      settlementId: string;
      remittanceId: string;
      values: Partial<RemittanceFormValues>;
    }) => updateRemittance(settlementId, remittanceId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Remittance updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update remittance"));
    },
  });
}

export function useDeleteRemittance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      settlementId,
      remittanceId,
    }: {
      settlementId: string;
      remittanceId: string;
    }) => deleteRemittance(settlementId, remittanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Remittance removed");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to remove remittance"));
    },
  });
}
