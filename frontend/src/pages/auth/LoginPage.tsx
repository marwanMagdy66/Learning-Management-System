
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { GoogleLogin } from "@react-oauth/google";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { Brand } from "@/components/Brand";
import { ApiError } from "@/services/apiClient";
import { useRateLimitCountdown } from "@/hooks/useRateLimitCountdown";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    loginWithGoogle,
    isLoading,
    error,
    clearError,
  } = useAuth();

  const {
    isRateLimited,
    startCountdown,
    formattedTime,
  } = useRateLimitCountdown("rate-limit:login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const from = (
    location.state as { from?: { pathname: string } } | null
  )?.from?.pathname;

  const getDashboard = (role: string) => {
    if (role === "ADMIN") return "/admin/dashboard";
    if (role === "INSTRUCTOR") return "/instructor/dashboard";
    return "/student/dashboard";
  };

  const redirectAfterLogin = (role: string) => {
    const defaultDashboard = getDashboard(role);

    const isAdminPath = from?.startsWith("/admin");
    const isInstructorPath = from?.startsWith("/instructor");
    const isStudentPath = from?.startsWith("/student");

    const canAccessPreviousPath =
      !!from &&
      !from.startsWith("/login") &&
      (
        (!isAdminPath || role === "ADMIN") &&
        (!isInstructorPath ||
          role === "ADMIN" ||
          role === "INSTRUCTOR") &&
        (!isStudentPath ||
          role === "ADMIN" ||
          role === "STUDENT")
      );

    navigate(
      canAccessPreviousPath ? from : defaultDashboard,
      {
        replace: true,
        state: null,
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    clearError();
    setValidationError(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setValidationError("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setValidationError("Please enter your password.");
      return;
    }

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters long.");
      return;
    }

    try {
      const authenticatedUser = await login({
        email: trimmedEmail,
        password,
      });

      redirectAfterLogin(authenticatedUser.role);
    } catch (err) {
      // Error message is already handled by AuthContext.
      // We only handle the countdown here.
      if (
        err instanceof ApiError &&
        err.isRateLimited &&
        err.retryAfter !== null
      ) {
        startCountdown(err.retryAfter);
      }
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    clearError();
    setValidationError(null);

    if (!credential) {
      setValidationError("Google did not return a valid credential.");
      return;
    }

    try {
      const authenticatedUser = await loginWithGoogle(credential);

      redirectAfterLogin(authenticatedUser.role);
    } catch {
      // Error message is already handled by AuthContext.
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-12 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="hero-grid absolute inset-0 opacity-40" />
        <div className="absolute left-1/2 top-10 size-96 -translate-x-1/2 rounded-full bg-violet-400/15 blur-3xl" />
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Brand />
        </div>

        <h2 className="mt-6 text-center text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
          Welcome back
        </h2>

        <p className="mt-2 text-center text-xs font-semibold text-slate-500 sm:text-sm">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-bold text-violet-600 transition hover:text-violet-700 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-line bg-white p-7 shadow-[0_12px_40px_rgba(20,20,54,.06)] sm:p-9">
          {(validationError || error) && (
            <div
              className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs font-semibold text-rose-700"
              role="alert"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-rose-600"
              />
              <div className="flex-1">
                {validationError || error}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-extrabold text-brand-950"
              >
                Email address
              </label>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail size={17} />
                </span>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-extrabold text-brand-950"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-[11px] font-bold text-violet-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={17} />
                </span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Min. 8 characters"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-11 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isRateLimited}
              className="btn-primary mt-3 flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold shadow-md hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Signing in...</span>
                </>
              ) : isRateLimited ? (
                <span>Try again in {formattedTime}</span>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Google Login */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-line" />
            <span className="text-xs font-semibold text-slate-400">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <div className="flex justify-center">
            {isLoading ? (
              <div className="text-sm font-semibold text-slate-500">
                Signing in...
              </div>
            ) : (
              <GoogleLogin
                onSuccess={(response) =>
                  handleGoogleSuccess(response.credential)
                }
                onError={() =>
                  setValidationError(
                    "Google sign-in failed. Please try again."
                  )
                }
                theme="outline"
                size="large"
                text="continue_with"
                shape="rectangular"
                width="280"
              />
            )}
          </div>

          <div className="mt-7 border-t border-line/80 pt-5 text-center">
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400">
              <Sparkles size={13} className="text-violet-500" />
              Secure, role-based LMS authentication
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
