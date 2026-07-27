import { useQuery } from "@tanstack/react-query";
import { getSettlement } from "../services";
import { SETTLEMENTS_QUERY_KEYS } from "../constants";

export function useSettlement(id: string) {
  return useQuery({
    queryKey: SETTLEMENTS_QUERY_KEYS.DETAIL(id),
    queryFn: () => getSettlement(id),
    enabled: !!id,
  });
}
