import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateVehicleStatus } from "../services";
import { VEHICLES_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { VehicleStatus } from "../types";

interface UpdateVehicleStatusVariables {
  id: string;
  status: VehicleStatus;
}

export function useUpdateVehicleStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: UpdateVehicleStatusVariables) =>
      updateVehicleStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VEHICLES_QUERY_KEYS.ALL });
      toast.success("Vehicle status updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update vehicle status"));
    },
  });
}
