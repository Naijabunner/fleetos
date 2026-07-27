import { Badge } from "@/components/ui/badge";
import { DRIVER_STATUS_META } from "../constants";
import type { DriverStatus } from "../types";

export function DriverStatusBadge({ status }: { status: DriverStatus }) {
  const meta = DRIVER_STATUS_META[status];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}