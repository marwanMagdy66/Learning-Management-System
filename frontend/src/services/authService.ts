
import { apiClient } from "./apiClient";
import type { BackendUser, UserRole } from "@/types";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
}

export interface RegisterResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthProfileResponse {
  userId: string;
  email: string;
  role: UserRole;
}

/**
 * Authentication service.
 * Access token is stored in an HttpOnly cookie by the backend.
 */
export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    return apiClient.post<RegisterResponse>("/auth/register", payload);
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>("/auth/login", payload);
  },

  async logout(): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>("/auth/logout");
  },

  async getMe(): Promise<AuthProfileResponse> {
    return apiClient.get<AuthProfileResponse>("/auth/me");
  },

  async updateMyAccount(
    data: { name?: string; email?: string; phone?: string },
  ): Promise<BackendUser> {
    return apiClient.patch<BackendUser>(
      "/users/update-my-account",
      data,
    );
  },
};
