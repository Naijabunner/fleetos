import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "../services";
import { AUTH_QUERY_KEYS } from "../constants";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.CURRENT_USER, null);
    },
  });
}
