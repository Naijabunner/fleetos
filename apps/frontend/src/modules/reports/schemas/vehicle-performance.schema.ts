import { z } from "zod";

export const vehiclePerformanceFilterSchema = z.object({
  vehicleId: z.string().optional(),
  from: z.string().min(1, "Start date is required"),
  to: z.string().min(1, "End date is required"),
  format: z.enum(["csv", "xlsx", "pdf"]),
});

export type VehiclePerformanceFilterValues = z.infer<typeof vehiclePerformanceFilterSchema>;
