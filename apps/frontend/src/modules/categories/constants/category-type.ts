import type { CategoryType } from "../types";

export const CATEGORY_TYPE_META: Record<
  CategoryType,
  { label: string; badgeVariant: "success" | "destructive" | "outline" }
> = {
  EARNING: { label: "Earning", badgeVariant: "success" },
  EXPENSE: { label: "Expense", badgeVariant: "destructive" },
  PAYABLE: { label: "Payable", badgeVariant: "outline" },
};
