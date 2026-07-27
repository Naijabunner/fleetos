import { useQuery } from "@tanstack/react-query";
import { listVehicles } from "../services";
import { VEHICLES_QUERY_KEYS } from "../constants";
import type { VehiclesQuery } from "../types";

export function useVehicles(query?: VehiclesQuery) {
  return useQuery({
    queryKey: VEHICLES_QUERY_KEYS.LIST(query),
    queryFn: () => listVehicles(query),
  });
}
