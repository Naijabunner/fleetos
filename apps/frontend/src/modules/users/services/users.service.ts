import { apiClient, API_ENDPOINTS } from "@/services";
import type { CreateUserFormValues, UpdateUserFormValues } from "../schemas";
import type { User, UsersQuery } from "../types";

export async function listUsers(query?: UsersQuery): Promise<User[]> {
  const { data } = await apiClient.get<User[]>(API_ENDPOINTS.USERS.LIST, {
    params: query,
  });
  return data;
}

export async function createUser(values: CreateUserFormValues): Promise<User> {
  const { data } = await apiClient.post<User>(API_ENDPOINTS.USERS.LIST, values);
  return data;
}

export async function updateUser(
  id: string,
  values: UpdateUserFormValues,
): Promise<User> {
  const { data } = await apiClient.patch<User>(API_ENDPOINTS.USERS.DETAIL(id), values);
  return data;
}
