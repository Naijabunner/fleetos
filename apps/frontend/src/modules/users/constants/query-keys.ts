import type { UsersQuery } from "../types";

export const USERS_QUERY_KEYS = {
  ALL: ["users"] as const,
  LIST: (query?: UsersQuery) => ["users", "list", query ?? {}] as const,
  DETAIL: (id: string) => ["users", "detail", id] as const,
};
