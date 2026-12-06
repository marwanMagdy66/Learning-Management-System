import { apiClient } from "./apiClient";
import type { BackendUser } from "@/types";

export interface AdminCreateUserPayload {
  name: string;
  email: string;
  password: string;
}

export interface AdminUpdateUserPayload {
  name?: string;
  email?: string;
  phone?: string;
}

/**
 * Service for NestJS Admin-only /users endpoints.
 * Orders, Payments, Enrollments, and Categories have no admin endpoints in the backend.
 */
export const adminService = {
  /**
   * List all users (Role: ADMIN)
   * GET /users
   */
  async getUsers(): Promise<BackendUser[]> {
    return apiClient.get<BackendUser[]>("/users");
  },

  /**
   * Get single user by ID (Role: ADMIN)
   * GET /users/:id
   */
  async getUserById(id: string): Promise<BackendUser> {
    return apiClient.get<BackendUser>(`/users/${id}`);
  },

  /**
   * Create a new user (Role: ADMIN)
   * POST /users (CreateUserDto: name, email, password; role defaults to STUDENT)
   */
  async createUser(payload: AdminCreateUserPayload): Promise<BackendUser> {
    return apiClient.post<BackendUser>("/users", payload);
  },

  /**
   * Update user profile fields (Role: ADMIN)
   * PATCH /users/:id (UpdateUserDto: name?, email?, phone?)
   */
  async updateUser(id: string, payload: AdminUpdateUserPayload): Promise<BackendUser> {
    return apiClient.patch<BackendUser>(`/users/${id}`, payload);
  },

  /**
   * Delete a user (Role: ADMIN)
   * DELETE /users/:id
   */
  async deleteUser(id: string): Promise<BackendUser> {
    return apiClient.delete<BackendUser>(`/users/${id}`);
  },
};
