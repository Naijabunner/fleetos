import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateDriverStatus } from "../services";
import { DRIVERS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { DriverStatus } from "../types";

interface UpdateDriverStatusVariables {
  id: string;
  status: DriverStatus;
}

export function useUpdateDriverStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: UpdateDriverStatusVariables) =>
      updateDriverStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DRIVERS_QUERY_KEYS.ALL });
      toast.success("Driver status updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update driver status"));
    },
  });
}
