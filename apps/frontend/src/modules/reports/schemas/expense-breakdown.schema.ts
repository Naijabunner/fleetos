import { z } from "zod";

export const expenseBreakdownFilterSchema = z.object({
  category: z.string().optional(),
  driverId: z.string().optional(),
  vehicleId: z.string().optional(),
  from: z.string().min(1, "Start date is required"),
  to: z.string().min(1, "End date is required"),
  format: z.enum(["csv", "xlsx", "pdf"]),
});

export type ExpenseBreakdownFilterValues = z.infer<typeof expenseBreakdownFilterSchema>;
