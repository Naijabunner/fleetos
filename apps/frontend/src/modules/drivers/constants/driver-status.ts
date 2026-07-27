import type { DriverStatus } from "../types";

export const DRIVER_STATUS_META: Record<
  DriverStatus,
  { label: string; badgeVariant: "success" | "outline" | "destructive" }
> = {
  ACTIVE: { label: "Active", badgeVariant: "success" },
  INACTIVE: { label: "Inactive", badgeVariant: "outline" },
  SUSPENDED: { label: "Suspended", badgeVariant: "destructive" },
};
