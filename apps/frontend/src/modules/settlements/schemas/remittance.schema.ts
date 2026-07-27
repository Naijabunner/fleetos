import { z } from "zod";

/** amount is signed: positive = driver -> company, negative = company -> driver. */
export const remittanceFormSchema = z.object({
  amount: z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Enter a valid amount"),
  description: z.string().optional(),
  entryDate: z.string().optional(),
});

export type RemittanceFormValues = z.infer<typeof remittanceFormSchema>;
