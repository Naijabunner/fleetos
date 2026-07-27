import { apiClient, API_ENDPOINTS } from "@/services";
import type {
  EarningFormValues,
  ExpenseFormValues,
  PayableFormValues,
  RemittanceFormValues,
  SettlementFormValues,
} from "../schemas";
import type {
  Settlement,
  SettlementDetail,
  SettlementEarning,
  SettlementExpense,
  SettlementPayable,
  SettlementRemittance,
  SettlementsQuery,
} from "../types";

function toEarningPayload(values: Partial<EarningFormValues>) {
  const { amount, tripCount, description, entryDate, ...rest } = values;
  return {
    ...rest,
    amount: amount === undefined ? undefined : Number(amount),
    tripCount: tripCount ? Number(tripCount) : undefined,
    description: description || undefined,
    entryDate: entryDate || undefined,
  };
}

function toExpensePayload(values: Partial<ExpenseFormValues>) {
  const { amount, description, entryDate, ...rest } = values;
  return {
    ...rest,
    amount: amount === undefined ? undefined : Number(amount),
    description: description || undefined,
    entryDate: entryDate || undefined,
  };
}

function toPayablePayload(values: Partial<PayableFormValues>) {
  const { amount, description, entryDate, ...rest } = values;
  return {
    ...rest,
    amount: amount === undefined ? undefined : Number(amount),
    description: description || undefined,
    entryDate: entryDate || undefined,
  };
}

function toRemittancePayload(values: Partial<RemittanceFormValues>) {
  const { amount, description, entryDate, ...rest } = values;
  return {
    ...rest,
    amount: amount === undefined ? undefined : Number(amount),
    description: description || undefined,
    entryDate: entryDate || undefined,
  };
}

// --- Settlement header --------------------------------------------------------

export async function listSettlements(query?: SettlementsQuery): Promise<Settlement[]> {
  const { data } = await apiClient.get<Settlement[]>(API_ENDPOINTS.SETTLEMENTS.LIST, {
    params: query,
  });
  return data;
}

export async function getSettlement(id: string): Promise<SettlementDetail> {
  const { data } = await apiClient.get<SettlementDetail>(API_ENDPOINTS.SETTLEMENTS.DETAIL(id));
  return data;
}

export async function createSettlement(values: SettlementFormValues): Promise<Settlement> {
  const { data } = await apiClient.post<Settlement>(API_ENDPOINTS.SETTLEMENTS.LIST, {
    ...values,
    notes: values.notes || undefined,
  });
  return data;
}

export async function updateSettlement(
  id: string,
  values: Partial<SettlementFormValues>,
): Promise<Settlement> {
  const { data } = await apiClient.patch<Settlement>(API_ENDPOINTS.SETTLEMENTS.DETAIL(id), {
    ...values,
    notes: values.notes || undefined,
  });
  return data;
}

// --- Lifecycle ------------------------------------------------------------

export async function submitSettlement(id: string): Promise<Settlement> {
  const { data } = await apiClient.post<Settlement>(API_ENDPOINTS.SETTLEMENTS.SUBMIT(id));
  return data;
}

export async function collectSettlement(id: string): Promise<Settlement> {
  const { data } = await apiClient.post<Settlement>(API_ENDPOINTS.SETTLEMENTS.COLLECT(id));
  return data;
}

export async function paySettlement(id: string): Promise<Settlement> {
  const { data } = await apiClient.post<Settlement>(API_ENDPOINTS.SETTLEMENTS.PAY(id));
  return data;
}

export async function voidSettlement(id: string, voidReason: string): Promise<Settlement> {
  const { data } = await apiClient.post<Settlement>(API_ENDPOINTS.SETTLEMENTS.VOID(id), {
    voidReason,
  });
  return data;
}

// --- Earnings ---------------------------------------------------------------

export async function createEarning(
  settlementId: string,
  values: EarningFormValues,
): Promise<SettlementEarning> {
  const { data } = await apiClient.post<SettlementEarning>(
    API_ENDPOINTS.SETTLEMENTS.EARNINGS(settlementId),
    toEarningPayload(values),
  );
  return data;
}

export async function updateEarning(
  settlementId: string,
  earningId: string,
  values: Partial<EarningFormValues>,
): Promise<SettlementEarning> {
  const { data } = await apiClient.patch<SettlementEarning>(
    API_ENDPOINTS.SETTLEMENTS.EARNING_DETAIL(settlementId, earningId),
    toEarningPayload(values),
  );
  return data;
}

export async function deleteEarning(settlementId: string, earningId: string): Promise<void> {
  await apiClient.delete(API_ENDPOINTS.SETTLEMENTS.EARNING_DETAIL(settlementId, earningId));
}

// --- Expenses -----------------------------------------------------------------

export async function createExpense(
  settlementId: string,
  values: ExpenseFormValues,
): Promise<SettlementExpense> {
  const { data } = await apiClient.post<SettlementExpense>(
    API_ENDPOINTS.SETTLEMENTS.EXPENSES(settlementId),
    toExpensePayload(values),
  );
  return data;
}

export async function updateExpense(
  settlementId: string,
  expenseId: string,
  values: Partial<ExpenseFormValues>,
): Promise<SettlementExpense> {
  const { data } = await apiClient.patch<SettlementExpense>(
    API_ENDPOINTS.SETTLEMENTS.EXPENSE_DETAIL(settlementId, expenseId),
    toExpensePayload(values),
  );
  return data;
}

export async function deleteExpense(settlementId: string, expenseId: string): Promise<void> {
  await apiClient.delete(API_ENDPOINTS.SETTLEMENTS.EXPENSE_DETAIL(settlementId, expenseId));
}

// --- Payables -----------------------------------------------------------------

export async function createPayable(
  settlementId: string,
  values: PayableFormValues,
): Promise<SettlementPayable> {
  const { data } = await apiClient.post<SettlementPayable>(
    API_ENDPOINTS.SETTLEMENTS.PAYABLES(settlementId),
    toPayablePayload(values),
  );
  return data;
}

export async function updatePayable(
  settlementId: string,
  payableId: string,
  values: Partial<PayableFormValues>,
): Promise<SettlementPayable> {
  const { data } = await apiClient.patch<SettlementPayable>(
    API_ENDPOINTS.SETTLEMENTS.PAYABLE_DETAIL(settlementId, payableId),
    toPayablePayload(values),
  );
  return data;
}

export async function deletePayable(settlementId: string, payableId: string): Promise<void> {
  await apiClient.delete(API_ENDPOINTS.SETTLEMENTS.PAYABLE_DETAIL(settlementId, payableId));
}

// --- Remittances --------------------------------------------------------------

export async function createRemittance(
  settlementId: string,
  values: RemittanceFormValues,
): Promise<SettlementRemittance> {
  const { data } = await apiClient.post<SettlementRemittance>(
    API_ENDPOINTS.SETTLEMENTS.REMITTANCES(settlementId),
    toRemittancePayload(values),
  );
  return data;
}

export async function updateRemittance(
  settlementId: string,
  remittanceId: string,
  values: Partial<RemittanceFormValues>,
): Promise<SettlementRemittance> {
  const { data } = await apiClient.patch<SettlementRemittance>(
    API_ENDPOINTS.SETTLEMENTS.REMITTANCE_DETAIL(settlementId, remittanceId),
    toRemittancePayload(values),
  );
  return data;
}

export async function deleteRemittance(
  settlementId: string,
  remittanceId: string,
): Promise<void> {
  await apiClient.delete(API_ENDPOINTS.SETTLEMENTS.REMITTANCE_DETAIL(settlementId, remittanceId));
}
