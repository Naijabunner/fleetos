import type { SettlementsQuery } from "../types";

export const SETTLEMENTS_QUERY_KEYS = {
  ALL: ["settlements"] as const,
  LIST: (query?: SettlementsQuery) => ["settlements", "list", query ?? {}] as const,
  DETAIL: (id: string) => ["settlements", "detail", id] as const,
};
