import { useQuery } from "@tanstack/react-query";
import { listDrivers } from "../services";
import { DRIVERS_QUERY_KEYS } from "../constants";
import type { DriversQuery } from "../types";

export function useDrivers(query?: DriversQuery) {
  return useQuery({
    queryKey: DRIVERS_QUERY_KEYS.LIST(query),
    queryFn: () => listDrivers(query),
  });
}
