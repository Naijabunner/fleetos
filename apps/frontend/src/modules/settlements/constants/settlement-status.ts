import type { PayableStatus, PayeeType, RemittanceStatus, SettlementStatus } from "../types";

export const SETTLEMENT_STATUS_META: Record<
  SettlementStatus,
  { label: string; badgeVariant: "outline" | "default" | "destructive" }
> = {
  DRAFT: { label: "Draft", badgeVariant: "outline" },
  SUBMITTED: { label: "Submitted", badgeVariant: "default" },
  VOID: { label: "Void", badgeVariant: "destructive" },
};

export const REMITTANCE_STATUS_META: Record<
  RemittanceStatus,
  { label: string; badgeVariant: "warning" | "success" }
> = {
  PENDING: { label: "Pending", badgeVariant: "warning" },
  COLLECTED: { label: "Collected", badgeVariant: "success" },
};

export const PAYABLE_STATUS_META: Record<
  PayableStatus,
  { label: string; badgeVariant: "warning" | "success" }
> = {
  PENDING: { label: "Pending", badgeVariant: "warning" },
  PAID: { label: "Paid", badgeVariant: "success" },
};

export const PAYEE_TYPE_META: Record<PayeeType, { label: string }> = {
  DRIVER: { label: "Driver" },
  VENDOR: { label: "Vendor" },
  OTHER: { label: "Other" },
};
