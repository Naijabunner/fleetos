import { useQuery } from "@tanstack/react-query";
import { listSettlements } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";
import type { SettlementsQuery } from "../types";

export function useSettlements(query?: SettlementsQuery) {
  return useQuery({
    queryKey: SETTLEMENTS_QUERY_KEYS.LIST(query),
    queryFn: () => listSettlements(query),
  });
}
