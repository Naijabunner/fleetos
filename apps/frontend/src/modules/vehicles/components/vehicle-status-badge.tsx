import { Badge } from "@/components/ui/badge";
import { VEHICLE_STATUS_META } from "../constants";
import type { VehicleStatus } from "../types";

export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  const meta = VEHICLE_STATUS_META[status];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}
