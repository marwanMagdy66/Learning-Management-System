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
  accessToken: string;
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
 * Service to interact with the NestJS /auth and /users endpoints.
 * Backend endpoints:
 * - POST /auth/register -> returns created User ({ id, name, email, role, createdAt })
 * - POST /auth/login -> returns { accessToken }
 * - GET /auth/me (JWT Guarded) -> returns { userId, email, role }
 * - GET /users/:id (JWT Guarded, Admin only)
 * - PATCH /users/update-my-account (JWT Guarded) -> updates current user's profile
 */
export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    return apiClient.post<RegisterResponse>("/auth/register", payload);
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>("/auth/login", payload);
  },

  async getMe(): Promise<AuthProfileResponse> {
    return apiClient.get<AuthProfileResponse>("/auth/me");
  },

  async updateMyAccount(data: { name?: string; email?: string; phone?: string }): Promise<BackendUser> {
    return apiClient.patch<BackendUser>("/users/update-my-account", data);
  },
};
