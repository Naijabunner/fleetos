import type { CategoriesQuery } from "../types";

export const CATEGORIES_QUERY_KEYS = {
  ALL: ["categories"] as const,
  LIST: (query?: CategoriesQuery) => ["categories", "list", query ?? {}] as const,
  DETAIL: (id: string) => ["categories", "detail", id] as const,
};
