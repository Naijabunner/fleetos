import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateUser } from "../services";
import { USERS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { UpdateUserFormValues } from "../schemas";

interface UpdateUserVariables {
  id: string;
  values: UpdateUserFormValues;
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, values }: UpdateUserVariables) => updateUser(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.ALL });
      toast.success("User updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update user"));
    },
  });
}
