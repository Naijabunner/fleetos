export type SettlementStatus = "DRAFT" | "SUBMITTED" | "VOID";
export type RemittanceStatus = "PENDING" | "COLLECTED";
export type PayableStatus = "PENDING" | "PAID";
export type PayeeType = "DRIVER" | "VENDOR" | "OTHER";

export interface LineItemCategory {
  id: string;
  type: "EARNING" | "EXPENSE" | "PAYABLE";
  name: string;
}

export interface SettlementEarning {
  id: string;
  settlementId: string;
  categoryId: string;
  category: LineItemCategory;
  amount: string;
  description: string | null;
  entryDate: string;
  tripCount: number | null;
  createdBy: string;
  createdAt: string;
}

export interface SettlementExpense {
  id: string;
  settlementId: string;
  categoryId: string;
  category: LineItemCategory;
  amount: string;
  description: string | null;
  entryDate: string;
  createdBy: string;
  createdAt: string;
}

export interface SettlementPayable {
  id: string;
  settlementId: string;
  categoryId: string;
  category: LineItemCategory;
  amount: string;
  payeeType: PayeeType;
  description: string | null;
  entryDate: string;
  createdBy: string;
  createdAt: string;
}

export interface SettlementRemittance {
  id: string;
  settlementId: string;
  amount: string;
  description: string | null;
  entryDate: string;
  createdBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  settlementId: string;
  action: string;
  previousStatus: string;
  newStatus: string;
  actorId: string;
  createdAt: string;
}

export interface Settlement {
  id: string;
  driverId: string;
  vehicleId: string;
  driver: { id: string; fullName: string };
  vehicle: { id: string; plateNumber: string };
  periodStart: string;
  periodEnd: string;
  status: SettlementStatus;
  remittanceStatus: RemittanceStatus;
  payableStatus: PayableStatus;
  remittanceCollectedAt: string | null;
  remittanceCollectedBy: string | null;
  payablePaidAt: string | null;
  payablePaidBy: string | null;
  voidReason: string | null;
  voidedAt: string | null;
  voidedBy: string | null;
  replacesSettlementId: string | null;
  grossEarnings: string;
  totalExpenses: string;
  totalPayables: string;
  totalRemittance: string;
  netBalance: string;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  submittedBy: string | null;
  isCompleted: boolean;
}

export interface SettlementDetail extends Settlement {
  earnings: SettlementEarning[];
  expenses: SettlementExpense[];
  payables: SettlementPayable[];
  remittances: SettlementRemittance[];
  auditLogs: AuditLogEntry[];
}

export interface SettlementsQuery {
  driverId?: string;
  vehicleId?: string;
  status?: SettlementStatus;
}
