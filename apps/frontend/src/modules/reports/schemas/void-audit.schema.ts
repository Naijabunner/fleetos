import { z } from "zod";

export const voidAuditFilterSchema = z.object({
  driverId: z.string().optional(),
  actor: z.string().optional(),
  from: z.string().min(1, "Start date is required"),
  to: z.string().min(1, "End date is required"),
  format: z.enum(["csv", "xlsx", "pdf"]),
});

export type VoidAuditFilterValues = z.infer<typeof voidAuditFilterSchema>;
