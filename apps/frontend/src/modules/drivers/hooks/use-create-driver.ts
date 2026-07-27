import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createDriver } from "../services";
import { DRIVERS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";

export function useCreateDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDriver,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DRIVERS_QUERY_KEYS.ALL });
      toast.success("Driver created");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to create driver"));
    },
  });
}
