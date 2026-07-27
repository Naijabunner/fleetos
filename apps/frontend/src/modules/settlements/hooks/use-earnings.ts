import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createEarning, deleteEarning, updateEarning } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { EarningFormValues } from "../schemas";

export function useCreateEarning() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ settlementId, values }: { settlementId: string; values: EarningFormValues }) =>
      createEarning(settlementId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Earning added");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to add earning"));
    },
  });
}

export function useUpdateEarning() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      settlementId,
      earningId,
      values,
    }: {
      settlementId: string;
      earningId: string;
      values: Partial<EarningFormValues>;
    }) => updateEarning(settlementId, earningId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Earning updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update earning"));
    },
  });
}

export function useDeleteEarning() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ settlementId, earningId }: { settlementId: string; earningId: string }) =>
      deleteEarning(settlementId, earningId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Earning removed");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to remove earning"));
    },
  });
}
