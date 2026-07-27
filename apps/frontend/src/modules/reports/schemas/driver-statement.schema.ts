import { z } from "zod";

export const driverStatementFilterSchema = z.object({
  driverId: z.string().min(1, "Driver is required"),
  from: z.string().min(1, "Start date is required"),
  to: z.string().min(1, "End date is required"),
  format: z.enum(["csv", "xlsx", "pdf"]),
});

export type DriverStatementFilterValues = z.infer<typeof driverStatementFilterSchema>;
