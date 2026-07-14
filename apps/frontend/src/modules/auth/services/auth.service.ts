import { apiClient, API_ENDPOINTS } from "@/services";
import type { LoginFormValues } from "../schemas";
import type { AuthUser } from "../types";

export async function login(payload: LoginFormValues): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthUser>(API_ENDPOINTS.AUTH.LOGIN, payload);
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>(API_ENDPOINTS.AUTH.ME);
  return data;
}
