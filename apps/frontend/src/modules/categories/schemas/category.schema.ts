import { z } from "zod";

export const categoryFormSchema = z.object({
  type: z.enum(["EARNING", "EXPENSE", "PAYABLE"]),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  sortOrder: z.string().regex(/^\d+$/, "Enter a whole number"),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
