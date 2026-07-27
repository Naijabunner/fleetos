import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateSettlement } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { SettlementFormValues } from "../schemas";

interface UpdateSettlementVariables {
  id: string;
  values: Partial<SettlementFormValues>;
}

export function useUpdateSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, values }: UpdateSettlementVariables) => updateSettlement(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Settlement updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update settlement"));
    },
  });
}
