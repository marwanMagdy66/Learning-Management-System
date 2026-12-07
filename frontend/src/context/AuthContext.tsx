import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService, type RegisterPayload, type LoginPayload, type AuthProfileResponse } from "@/services/authService";
import type { UserRole } from "@/types";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  refreshProfile: () => Promise<void>;
}

const TOKEN_KEY = "access_token";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

const logout = useCallback(() => {
  localStorage.removeItem(TOKEN_KEY);
  setToken(null);
  setUser(null);
  setError(null);
  setIsLoading(false);
}, []);

  const fetchProfile = useCallback(async (activeToken: string) => {
    try {
      const profile = await authService.getMe();
      // Ignore response if the session has changed
    if (localStorage.getItem(TOKEN_KEY) !== activeToken) return;

      setUser({
        id: profile.userId,
        email: profile.email,
        role: profile.role,
      });
    } catch (err) {
       // Don't let an old request affect the current session
    if (localStorage.getItem(TOKEN_KEY) !== activeToken) return;

      console.error("Failed to load user profile with existing token:", err);
      // If token is expired or invalid (401), clean up
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    } finally {
    // Only update loading state for the active session
    if (localStorage.getItem(TOKEN_KEY) === activeToken) {
      setIsLoading(false);
    }
  }
  }, []);

  useEffect(() => {
    if (token) {
      fetchProfile(token);
    } else {
      setIsLoading(false);
    }
  }, [token, fetchProfile]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await authService.login(payload);
        const receivedToken = response.accessToken;
        localStorage.setItem(TOKEN_KEY, receivedToken);
        setToken(receivedToken);

        // Immediately fetch user profile via /auth/me
        const profile = await authService.getMe();
        setUser({
          id: profile.userId,
          email: profile.email,
          role: profile.role,
        });
      } catch (err: unknown) {
        let msg = "Invalid credentials. Please try again.";
        if (err && typeof err === "object" && "data" in err) {
          const apiErr = err as { data?: { message?: string | string[] } };
          if (Array.isArray(apiErr.data?.message)) {
            msg = apiErr.data.message.join(", ");
          } else if (typeof apiErr.data?.message === "string") {
            msg = apiErr.data.message;
          }
        } else if (err instanceof Error) {
          msg = err.message;
        }
        setError(msg);
        throw new Error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      setIsLoading(true);
      setError(null);
      try {
        await authService.register(payload);
        // After successful registration, automatically log in the user
        await login({ email: payload.email, password: payload.password });
      } catch (err: unknown) {
        let msg = "Registration failed. Please check your inputs.";
        if (err && typeof err === "object" && "data" in err) {
          const apiErr = err as { data?: { message?: string | string[] } };
          if (Array.isArray(apiErr.data?.message)) {
            msg = apiErr.data.message.join(", ");
          } else if (typeof apiErr.data?.message === "string") {
            msg = apiErr.data.message;
          }
        } else if (err instanceof Error) {
          msg = err.message;
        }
        setError(msg);
        throw new Error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [login],
  );

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    await fetchProfile(token);
  }, [token, fetchProfile]);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isLoading,
    error,
    login,
    register,
    logout,
    clearError,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
