import { Badge } from "@/components/ui/badge";
import {
  PAYABLE_STATUS_META,
  REMITTANCE_STATUS_META,
  SETTLEMENT_STATUS_META,
} from "../constants";
import type { PayableStatus, RemittanceStatus, SettlementStatus } from "../types";

export function SettlementStatusBadge({ status }: { status: SettlementStatus }) {
  const meta = SETTLEMENT_STATUS_META[status];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}

export function RemittanceStatusBadge({ status }: { status: RemittanceStatus }) {
  const meta = REMITTANCE_STATUS_META[status];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}

export function PayableStatusBadge({ status }: { status: PayableStatus }) {
  const meta = PAYABLE_STATUS_META[status];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}
