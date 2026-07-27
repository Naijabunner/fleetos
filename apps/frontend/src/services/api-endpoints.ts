export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL is not set");
}

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  DRIVERS: {
    LIST: "/drivers",
    DETAIL: (id: string) => `/drivers/${id}`,
  },
  VEHICLES: {
    LIST: "/vehicles",
    DETAIL: (id: string) => `/vehicles/${id}`,
  },
  CATEGORIES: {
    LIST: "/categories",
    DETAIL: (id: string) => `/categories/${id}`,
  },
  USERS: {
    LIST: "/users",
    DETAIL: (id: string) => `/users/${id}`,
  },
  SETTLEMENTS: {
    LIST: "/settlements",
    DETAIL: (id: string) => `/settlements/${id}`,
    SUBMIT: (id: string) => `/settlements/${id}/submit`,
    COLLECT: (id: string) => `/settlements/${id}/collect`,
    PAY: (id: string) => `/settlements/${id}/pay`,
    VOID: (id: string) => `/settlements/${id}/void`,
    EARNINGS: (id: string) => `/settlements/${id}/earnings`,
    EARNING_DETAIL: (id: string, earningId: string) => `/settlements/${id}/earnings/${earningId}`,
    EXPENSES: (id: string) => `/settlements/${id}/expenses`,
    EXPENSE_DETAIL: (id: string, expenseId: string) => `/settlements/${id}/expenses/${expenseId}`,
    PAYABLES: (id: string) => `/settlements/${id}/payables`,
    PAYABLE_DETAIL: (id: string, payableId: string) => `/settlements/${id}/payables/${payableId}`,
    REMITTANCES: (id: string) => `/settlements/${id}/remittances`,
    REMITTANCE_DETAIL: (id: string, remittanceId: string) =>
      `/settlements/${id}/remittances/${remittanceId}`,
  },
  REPORTS: {
    SETTLEMENT_SUMMARY: "/reports/settlement-summary",
    DRIVER_STATEMENT: "/reports/driver-statement",
    OUTSTANDING_BALANCES: "/reports/outstanding-balances",
    EXPENSE_BREAKDOWN: "/reports/expense-breakdown",
    VEHICLE_PERFORMANCE: "/reports/vehicle-performance",
    TREND: "/reports/trend",
    VOID_AUDIT: "/reports/void-audit",
  },
  DASHBOARD: {
    SUMMARY: "/dashboard/summary",
    TREND: "/dashboard/trend",
    ATTENTION: "/dashboard/attention",
  },
} as const;
