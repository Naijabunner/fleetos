import { useQuery } from "@tanstack/react-query";
import { getAttentionList } from "../services";
import { DASHBOARD_QUERY_KEYS } from "../constants";

export function useAttentionList() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.ATTENTION,
    queryFn: getAttentionList,
  });
}
