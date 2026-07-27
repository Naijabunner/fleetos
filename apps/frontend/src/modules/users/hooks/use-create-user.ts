import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createUser } from "../services";
import { USERS_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.ALL });
      toast.success("User created");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to create user"));
    },
  });
}
