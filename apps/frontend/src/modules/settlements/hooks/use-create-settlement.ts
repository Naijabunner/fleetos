import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createSettlement } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";

export function useCreateSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSettlement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENTS_QUERY_KEYS.ALL });
      toast.success("Settlement created");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to create settlement"));
    },
  });
}
