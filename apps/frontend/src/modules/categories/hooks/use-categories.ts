import { useQuery } from "@tanstack/react-query";
import { listCategories } from "../services";
import { CATEGORIES_QUERY_KEYS } from "../constants";
import type { CategoriesQuery } from "../types";

export function useCategories(query?: CategoriesQuery) {
  return useQuery({
    queryKey: CATEGORIES_QUERY_KEYS.LIST(query),
    queryFn: () => listCategories(query),
  });
}
