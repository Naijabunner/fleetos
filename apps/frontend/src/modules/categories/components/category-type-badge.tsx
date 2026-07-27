import { Badge } from "@/components/ui/badge";
import { CATEGORY_TYPE_META } from "../constants";
import type { CategoryType } from "../types";

export function CategoryTypeBadge({ type }: { type: CategoryType }) {
  const meta = CATEGORY_TYPE_META[type];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}
