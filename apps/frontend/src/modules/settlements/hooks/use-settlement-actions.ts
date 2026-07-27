import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  collectSettlement,
  paySettlement,
  submitSettlement,
  voidSettlement,
} from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";

function useSettlementAction(
  mutationFn: (id: string) => Promise<unknown>,
  successMessage: string,
  errorFallback: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success(successMessage);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, errorFallback));
    },
  });
}

export function useSubmitSettlement() {
  return useSettlementAction(submitSettlement, "Settlement submitted", "Failed to submit settlement");
}

export function useCollectSettlement() {
  return useSettlementAction(
    collectSettlement,
    "Remittance marked as collected",
    "Failed to mark remittance as collected",
  );
}

export function usePaySettlement() {
  return useSettlementAction(
    paySettlement,
    "Payables marked as paid",
    "Failed to mark payables as paid",
  );
}

export function useVoidSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, voidReason }: { id: string; voidReason: string }) =>
      voidSettlement(id, voidReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Settlement voided");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to void settlement"));
    },
  });
}
