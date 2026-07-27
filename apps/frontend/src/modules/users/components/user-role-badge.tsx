import { Badge } from "@/components/ui/badge";
import { USER_ROLE_META } from "../constants";
import type { UserRole } from "../types";

export function UserRoleBadge({ role }: { role: UserRole }) {
  const meta = USER_ROLE_META[role];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}
