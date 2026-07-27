import { apiClient, API_ENDPOINTS } from "@/services";
import type { VehicleFormValues } from "../schemas";
import type { Vehicle, VehicleStatus, VehiclesQuery } from "../types";

interface VehiclePayload
  extends Omit<Partial<VehicleFormValues>, "year" | "currentOdometer"> {
  year?: number;
  currentOdometer?: number;
}

function toPayload(values: Partial<VehicleFormValues>): VehiclePayload {
  const { year, currentOdometer, ...rest } = values;
  return {
    ...rest,
    year: year === undefined ? undefined : Number(year),
    currentOdometer:
      currentOdometer === undefined || currentOdometer === ""
        ? undefined
        : Number(currentOdometer),
  };
}

export async function listVehicles(query?: VehiclesQuery): Promise<Vehicle[]> {
  const { data } = await apiClient.get<Vehicle[]>(API_ENDPOINTS.VEHICLES.LIST, {
    params: query,
  });
  return data;
}

export async function createVehicle(values: VehicleFormValues): Promise<Vehicle> {
  const { data } = await apiClient.post<Vehicle>(
    API_ENDPOINTS.VEHICLES.LIST,
    toPayload(values),
  );
  return data;
}

export async function updateVehicle(
  id: string,
  values: Partial<VehicleFormValues>,
): Promise<Vehicle> {
  const { data } = await apiClient.patch<Vehicle>(
    API_ENDPOINTS.VEHICLES.DETAIL(id),
    toPayload(values),
  );
  return data;
}

export async function updateVehicleStatus(
  id: string,
  status: VehicleStatus,
): Promise<Vehicle> {
  const { data } = await apiClient.patch<Vehicle>(API_ENDPOINTS.VEHICLES.DETAIL(id), {
    status,
  });
  return data;
}
