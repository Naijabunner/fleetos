import type { UserRole } from "@/types";

export type { UserRole };

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface UsersQuery {
  search?: string;
}
