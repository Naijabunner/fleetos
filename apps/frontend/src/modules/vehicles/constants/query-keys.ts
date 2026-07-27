import type { VehiclesQuery } from "../types";

export const VEHICLES_QUERY_KEYS = {
  ALL: ["vehicles"] as const,
  LIST: (query?: VehiclesQuery) => ["vehicles", "list", query ?? {}] as const,
  DETAIL: (id: string) => ["vehicles", "detail", id] as const,
};
