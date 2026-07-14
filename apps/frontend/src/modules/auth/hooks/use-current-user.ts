import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "../services";
import { AUTH_QUERY_KEYS } from "../constants";

export function useCurrentUser() {
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.CURRENT_USER,
    queryFn: getCurrentUser,
    retry: false,
  });
}
