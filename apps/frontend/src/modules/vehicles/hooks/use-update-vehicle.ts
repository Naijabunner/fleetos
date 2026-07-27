import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateVehicle } from "../services";
import { VEHICLES_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { VehicleFormValues } from "../schemas";

interface UpdateVehicleVariables {
  id: string;
  values: Partial<VehicleFormValues>;
}

export function useUpdateVehicle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, values }: UpdateVehicleVariables) => updateVehicle(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VEHICLES_QUERY_KEYS.ALL });
      toast.success("Vehicle updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update vehicle"));
    },
  });
}
