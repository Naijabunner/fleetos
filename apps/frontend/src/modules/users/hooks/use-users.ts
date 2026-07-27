import { useQuery } from "@tanstack/react-query";
import { listUsers } from "../services";
import { USERS_QUERY_KEYS } from "../constants";
import type { UsersQuery } from "../types";

export function useUsers(query?: UsersQuery) {
  return useQuery({
    queryKey: USERS_QUERY_KEYS.LIST(query),
    queryFn: () => listUsers(query),
  });
}
