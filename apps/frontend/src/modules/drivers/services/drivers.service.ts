import { apiClient, API_ENDPOINTS } from "@/services";
import type { DriverFormValues } from "../schemas";
import type { Driver, DriverStatus, DriversQuery } from "../types";

type DriverPayload = Partial<Record<keyof DriverFormValues, string | undefined>>;

function toPayload(values: Partial<DriverFormValues>): DriverPayload {
  const entries = Object.entries(values).map(([key, value]) => [
    key,
    value === "" ? undefined : value,
  ]);
  return Object.fromEntries(entries) as DriverPayload;
}

export async function listDrivers(query?: DriversQuery): Promise<Driver[]> {
  const { data } = await apiClient.get<Driver[]>(API_ENDPOINTS.DRIVERS.LIST, {
    params: query,
  });
  return data;
}

export async function createDriver(values: DriverFormValues): Promise<Driver> {
  const { data } = await apiClient.post<Driver>(
    API_ENDPOINTS.DRIVERS.LIST,
    toPayload(values),
  );
  return data;
}

export async function updateDriver(
  id: string,
  values: Partial<DriverFormValues>,
): Promise<Driver> {
  const { data } = await apiClient.patch<Driver>(
    API_ENDPOINTS.DRIVERS.DETAIL(id),
    toPayload(values),
  );
  return data;
}

export async function updateDriverStatus(
  id: string,
  status: DriverStatus,
): Promise<Driver> {
  const { data } = await apiClient.patch<Driver>(API_ENDPOINTS.DRIVERS.DETAIL(id), {
    status,
  });
  return data;
}
