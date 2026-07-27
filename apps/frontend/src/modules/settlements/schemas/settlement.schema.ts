import { z } from "zod";

export const settlementFormSchema = z.object({
  driverId: z.string().min(1, "Driver is required"),
  vehicleId: z.string().min(1, "Vehicle is required"),
  periodStart: z.string().min(1, "Start date is required"),
  periodEnd: z.string().min(1, "End date is required"),
  notes: z.string().optional(),
});

export type SettlementFormValues = z.infer<typeof settlementFormSchema>;
