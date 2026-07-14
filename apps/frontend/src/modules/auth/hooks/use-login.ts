import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "../services";
import { AUTH_QUERY_KEYS } from "../constants";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.CURRENT_USER, user);
    },
  });
}
