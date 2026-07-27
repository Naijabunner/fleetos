import { z } from "zod";

export const voidFormSchema = z.object({
  voidReason: z.string().min(1, "A reason is required"),
});

export type VoidFormValues = z.infer<typeof voidFormSchema>;
