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

export interface ForgotPasswordResponse {
  message: string;
}

export interface VerifyResetCodePayload {
  email: string;
  code: string;
}

export interface VerifyResetCodeResponse {
  message: string;
  resetToken: string;
}

export interface ResetPasswordPayload {
  resetToken: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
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

  async googleLogin(credential: string): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>("/auth/google", {
      credential,
    });
  },


  async logout(): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>("/auth/logout");
  },

  async getMe(): Promise<AuthProfileResponse> {
    return apiClient.get<AuthProfileResponse>("/auth/me");
  },

  async updateMyAccount(data: {
    name?: string;
    email?: string;
    phone?: string;
  }): Promise<BackendUser> {
    return apiClient.patch<BackendUser>("/users/update-my-account", data);
  },

  async forgetPassword(email: string): Promise<ForgotPasswordResponse> {
    return apiClient.post<ForgotPasswordResponse>("/auth/forgot-password", {
      email,
    });
  },

  async verifyResetCode(
    payload: VerifyResetCodePayload,
  ): Promise<VerifyResetCodeResponse> {
    return apiClient.post<VerifyResetCodeResponse>(
      "/auth/verify-reset-code",
      payload,
    );
  },
  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<ResetPasswordResponse> {
    return apiClient.post<ResetPasswordResponse>(
      "/auth/reset-password",
      payload,
    );
  },





};
