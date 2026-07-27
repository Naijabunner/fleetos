import { z } from "zod";

export const driverFormSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.email("Enter a valid email address"),
  licenseNumber: z.string().optional(),
  licenseExpiry: z.string().optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
});

export type DriverFormValues = z.infer<typeof driverFormSchema>;
