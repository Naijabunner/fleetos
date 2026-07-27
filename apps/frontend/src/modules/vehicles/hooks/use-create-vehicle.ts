import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createVehicle } from "../services";
import { VEHICLES_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";

export function useCreateVehicle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createVehicle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VEHICLES_QUERY_KEYS.ALL });
      toast.success("Vehicle created");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to create vehicle"));
    },
  });
}
