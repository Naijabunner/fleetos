import { z } from "zod";

export const vehicleFormSchema = z.object({
  plateNumber: z.string().min(1, "Plate number is required"),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z.string().regex(/^\d{4}$/, "Enter a valid 4-digit year"),
  color: z.string().min(1, "Color is required"),
  vin: z.string().min(1, "VIN is required"),
  ownershipType: z.enum(["COMPANY_OWNED", "DRIVER_OWNED", "LEASED"]),
  currentOdometer: z.string().optional(),
});

export type VehicleFormValues = z.infer<typeof vehicleFormSchema>;
