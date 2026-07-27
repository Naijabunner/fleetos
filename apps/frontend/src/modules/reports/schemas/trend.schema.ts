import { z } from "zod";

export const trendFilterSchema = z.object({
  granularity: z.enum(["weekly", "monthly"]),
  from: z.string().min(1, "Start date is required"),
  to: z.string().min(1, "End date is required"),
  format: z.enum(["csv", "xlsx", "pdf"]),
});

export type TrendFilterValues = z.infer<typeof trendFilterSchema>;
