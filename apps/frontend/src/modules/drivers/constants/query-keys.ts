import type { DriversQuery } from "../types";

export const DRIVERS_QUERY_KEYS = {
  ALL: ["drivers"] as const,
  LIST: (query?: DriversQuery) => ["drivers", "list", query ?? {}] as const,
  DETAIL: (id: string) => ["drivers", "detail", id] as const,
};
