import type { UserRole } from "@/types";

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}
