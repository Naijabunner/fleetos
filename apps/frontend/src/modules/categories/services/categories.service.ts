import { apiClient, API_ENDPOINTS } from "@/services";
import type { CategoryFormValues } from "../schemas";
import type { Category, CategoriesQuery } from "../types";

interface CategoryPayload extends Omit<Partial<CategoryFormValues>, "sortOrder"> {
  sortOrder?: number;
}

function toPayload(values: Partial<CategoryFormValues>): CategoryPayload {
  const { sortOrder, ...rest } = values;
  return {
    ...rest,
    sortOrder: sortOrder === undefined ? undefined : Number(sortOrder),
  };
}

export async function listCategories(query?: CategoriesQuery): Promise<Category[]> {
  const { data } = await apiClient.get<Category[]>(API_ENDPOINTS.CATEGORIES.LIST, {
    params: query,
  });
  return data;
}

export async function createCategory(values: CategoryFormValues): Promise<Category> {
  const { data } = await apiClient.post<Category>(
    API_ENDPOINTS.CATEGORIES.LIST,
    toPayload(values),
  );
  return data;
}

export async function updateCategory(
  id: string,
  values: Partial<CategoryFormValues>,
): Promise<Category> {
  const { data } = await apiClient.patch<Category>(
    API_ENDPOINTS.CATEGORIES.DETAIL(id),
    toPayload(values),
  );
  return data;
}

export async function setCategoryActive(id: string, isActive: boolean): Promise<Category> {
  const { data } = await apiClient.patch<Category>(API_ENDPOINTS.CATEGORIES.DETAIL(id), {
    isActive,
  });
  return data;
}
