/**
 * Base API Client configuration for the LMS NestJS REST API.
 */

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string) || "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data?: unknown,
  ) {
    super(`API Error: ${status} ${statusText}`);
    this.name = "ApiError";
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }

  get retryAfter(): number | null {
    if (!this.data || typeof this.data !== "object") {
      return null;
    }

    const value = (this.data as { retryAfter?: unknown }).retryAfter;

    return typeof value === "number" && Number.isFinite(value) && value > 0
      ? value
      : null;
  }
}

export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong",
): string {
  if (err instanceof ApiError) {
    const message = readMessage(err.data);
    if (message) return message;
  }

  if (err && typeof err === "object" && "data" in err) {
    const message = readMessage((err as { data?: unknown }).data);
    if (message) return message;
  }

  if (err instanceof Error && err.message.trim()) return err.message;
  return fallback;
}

function readMessage(data: unknown): string | null {
  if (!data || typeof data !== "object" || !("message" in data)) {
    return null;
  }

  const message = (data as { message?: unknown }).message;

  if (typeof message === "string" && message.trim()) {
    return message;
  }

  if (Array.isArray(message)) {
    const parts = message.map(String).filter(Boolean);
    if (parts.length > 0) return parts.join(", ");
  }

  return null;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    let errorData: unknown;

    try {
      errorData = await response.json();
    } catch {
      errorData = await response.text();
    }

    throw new ApiError(response.status, response.statusText, errorData);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, data?: unknown, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: "POST",
      body: data !== undefined ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(endpoint: string, data?: unknown, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: data !== undefined ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
};
