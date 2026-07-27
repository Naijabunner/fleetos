export type CategoryType = "EARNING" | "EXPENSE" | "PAYABLE";

export interface Category {
  id: string;
  type: CategoryType;
  name: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesQuery {
  type?: CategoryType;
  search?: string;
  isActive?: boolean;
}
