import { z } from "zod";

export const settlementSummaryFilterSchema = z.object({
  driverId: z.string().optional(),
  vehicleId: z.string().optional(),
  from: z.string().min(1, "Start date is required"),
  to: z.string().min(1, "End date is required"),
  status: z.enum(["DRAFT", "SUBMITTED", "VOID"]).optional(),
  remittanceStatus: z.enum(["PENDING", "COLLECTED"]).optional(),
  payableStatus: z.enum(["PENDING", "PAID"]).optional(),
  format: z.enum(["csv", "xlsx", "pdf"]),
});

export type SettlementSummaryFilterValues = z.infer<typeof settlementSummaryFilterSchema>;
