import { z } from "zod";

const roleSchema = z.enum(["SUPER_ADMIN", "FLEET_MANAGER", "ACCOUNTANT", "DRIVER"]);

export const createUserFormSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters"),
  name: z.string().optional(),
  role: roleSchema,
});

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;

export const updateUserFormSchema = z.object({
  email: z.email("Enter a valid email address"),
  name: z.string().optional(),
  role: roleSchema,
});

export type UpdateUserFormValues = z.infer<typeof updateUserFormSchema>;
