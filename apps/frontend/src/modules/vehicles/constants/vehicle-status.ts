import type { VehicleOwnershipType, VehicleStatus } from "../types";

export const VEHICLE_STATUS_META: Record<
  VehicleStatus,
  { label: string; badgeVariant: "success" | "outline" }
> = {
  ACTIVE: { label: "Active", badgeVariant: "success" },
  INACTIVE: { label: "Inactive", badgeVariant: "outline" },
};

export const VEHICLE_OWNERSHIP_META: Record<VehicleOwnershipType, { label: string }> = {
  COMPANY_OWNED: { label: "Company owned" },
  DRIVER_OWNED: { label: "Driver owned" },
  LEASED: { label: "Leased" },
};
