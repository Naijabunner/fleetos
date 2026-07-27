import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateDriver } from "../services";
import { DRIVERS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { DriverFormValues } from "../schemas";

interface UpdateDriverVariables {
  id: string;
  values: Partial<DriverFormValues>;
}

export function useUpdateDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, values }: UpdateDriverVariables) => updateDriver(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DRIVERS_QUERY_KEYS.ALL });
      toast.success("Driver updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update driver"));
    },
  });
}
