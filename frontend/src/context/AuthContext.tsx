
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  authService,
  type RegisterPayload,
  type LoginPayload,
} from "@/services/authService";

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

  login: (payload: LoginPayload) => Promise<AuthUser>;
  loginWithGoogle: (credential: string) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;

  clearError: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Prevent stale requests from modifying a newer session.
  const sessionVersion = useRef(0);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loadProfile = useCallback(async (version: number) => {
    try {
      const profile = await authService.getMe();

      if (sessionVersion.current !== version) return;

      const authenticatedUser: AuthUser = {
        id: profile.userId,
        email: profile.email,
        role: profile.role,
      };

      setUser(authenticatedUser);
    } catch (err) {
      if (sessionVersion.current !== version) return;

      console.error("Failed to load authenticated user:", err);
      setUser(null);
    } finally {
      if (sessionVersion.current === version) {
        setIsLoading(false);
      }
    }
  }, []);

  // Check the existing cookie session when the application starts.
  useEffect(() => {
    // Remove the old token saved by the previous localStorage auth.
    localStorage.removeItem("access_token");

    const version = ++sessionVersion.current;

    void loadProfile(version);

    return () => {
      sessionVersion.current++;
    };
  }, [loadProfile]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const version = ++sessionVersion.current;

      setIsLoading(true);
      setError(null);
      setUser(null);

      try {
        // Backend validates credentials and sets the HttpOnly cookie.
        await authService.login(payload);

        // Get the authenticated user's profile using the cookie.
        const profile = await authService.getMe();

        if (sessionVersion.current !== version) {
          throw new Error("Login session was interrupted. Please try again.");
        }

        const authenticatedUser: AuthUser = {
          id: profile.userId,
          email: profile.email,
          role: profile.role,
        };

        setUser(authenticatedUser);

        return authenticatedUser;
      } catch (err: unknown) {
        if (sessionVersion.current !== version) {
          throw err;
        }

        let message = "Invalid credentials. Please try again.";

        if (err && typeof err === "object" && "data" in err) {
          const apiError = err as {
            data?: { message?: string | string[] };
          };

          if (Array.isArray(apiError.data?.message)) {
            message = apiError.data.message.join(", ");
          } else if (typeof apiError.data?.message === "string") {
            message = apiError.data.message;
          }
        } else if (err instanceof Error) {
          message = err.message;
        }

        setUser(null);
        setError(message);

        throw err;
      } finally {
        if (sessionVersion.current === version) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  // Login or register using Google OAuth.
  const loginWithGoogle = useCallback(
    async (credential: string): Promise<AuthUser> => {
      const version = ++sessionVersion.current;

      setIsLoading(true);
      setError(null);
      setUser(null);

      try {
        // Backend verifies the Google ID token and sets the HttpOnly cookie.
        await authService.googleLogin(credential);

        // Retrieve the authenticated profile using the cookie.
        const profile = await authService.getMe();

        if (sessionVersion.current !== version) {
          throw new Error("Login session was interrupted. Please try again.");
        }

        const authenticatedUser: AuthUser = {
          id: profile.userId,
          email: profile.email,
          role: profile.role,
        };

        setUser(authenticatedUser);

        return authenticatedUser;
      } catch (err: unknown) {
        if (sessionVersion.current !== version) {
          throw err;
        }

        let message = "Google sign-in failed. Please try again.";

        if (err && typeof err === "object" && "data" in err) {
          const apiError = err as {
            data?: { message?: string | string[] };
          };

          if (Array.isArray(apiError.data?.message)) {
            message = apiError.data.message.join(", ");
          } else if (typeof apiError.data?.message === "string") {
            message = apiError.data.message;
          }
        } else if (err instanceof Error) {
          message = err.message;
        }

        setUser(null);
        setError(message);

        throw err;
      } finally {
        if (sessionVersion.current === version) {
          setIsLoading(false);
        }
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

        await login({
          email: payload.email,
          password: payload.password,
        });
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        }

        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [login],
  );

  const logout = useCallback(async () => {
    // Invalidate pending requests immediately.
    sessionVersion.current++;

    // Clear frontend authentication state immediately.
    setUser(null);
    setError(null);
    setIsLoading(false);

    try {
      // Backend clears the HttpOnly cookie.
      await authService.logout();
    } catch (err) {
      console.error("Logout request failed:", err);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const version = ++sessionVersion.current;

    setIsLoading(true);

    await loadProfile(version);
  }, [loadProfile]);

  const value: AuthContextType = {
    user,

    // HttpOnly cookies cannot be accessed through JavaScript.
    token: null,

    isAuthenticated: Boolean(user),
    isLoading,
    error,

    login,
    loginWithGoogle,
    register,
    logout,
    clearError,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
