import { z } from "zod";

export const payableFormSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount"),
  payeeType: z.enum(["DRIVER", "VENDOR", "OTHER"]),
  description: z.string().optional(),
  entryDate: z.string().optional(),
});

export type PayableFormValues = z.infer<typeof payableFormSchema>;
