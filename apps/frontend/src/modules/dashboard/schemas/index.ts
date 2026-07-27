import { z } from "zod";

export const dateRangeFilterSchema = z
  .object({
    from: z.string().min(1, "Start date is required"),
    to: z.string().min(1, "End date is required"),
  })
  .refine((values) => values.to >= values.from, {
    message: "End date must be on or after the start date",
    path: ["to"],
  });

export type DateRangeFilterValues = z.infer<typeof dateRangeFilterSchema>;
