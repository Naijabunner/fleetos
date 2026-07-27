import { z } from "zod";

export const outstandingBalancesFilterSchema = z.object({
  driverId: z.string().optional(),
  vehicleId: z.string().optional(),
  overdueOnly: z.boolean().optional(),
  format: z.enum(["csv", "xlsx", "pdf"]),
});

export type OutstandingBalancesFilterValues = z.infer<typeof outstandingBalancesFilterSchema>;
