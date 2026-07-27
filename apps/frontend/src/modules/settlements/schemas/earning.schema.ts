import { z } from "zod";

export const earningFormSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount"),
  description: z.string().optional(),
  entryDate: z.string().optional(),
  tripCount: z.string().optional(),
});

export type EarningFormValues = z.infer<typeof earningFormSchema>;
