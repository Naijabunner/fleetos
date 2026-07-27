import type { UserRole } from "../types";

export const USER_ROLE_META: Record<
  UserRole,
  { label: string; badgeVariant: "default" | "success" | "warning" | "outline" }
> = {
  SUPER_ADMIN: { label: "Super Admin", badgeVariant: "default" },
  FLEET_MANAGER: { label: "Fleet Manager", badgeVariant: "success" },
  ACCOUNTANT: { label: "Accountant", badgeVariant: "warning" },
  DRIVER: { label: "Driver", badgeVariant: "outline" },
};
