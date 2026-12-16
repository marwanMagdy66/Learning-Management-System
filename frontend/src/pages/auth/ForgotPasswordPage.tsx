
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Mail, AlertCircle } from "lucide-react";
import { Brand } from "@/components/Brand";
import { authService } from "@/services/authService";
import {
  ApiError,
  getErrorMessage,
} from "@/services/apiClient";
import { useRateLimitCountdown } from "@/hooks/useRateLimitCountdown";

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const {
    isRateLimited,
    startCountdown,
    formattedTime,
  } = useRateLimitCountdown("rate-limit:forgot-password");

  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmed || !emailRegex.test(trimmed)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    setValidationError(null);
    setServerError(null);
    setIsLoading(true);

    try {
      await authService.forgetPassword(trimmed);

      navigate("/verify-reset-code", {
        state: { email: trimmed },
      });
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.isRateLimited &&
        error.retryAfter !== null
      ) {
        startCountdown(error.retryAfter);
      }

      setServerError(
        getErrorMessage(error, "Something went wrong. Please try again."),
      );
    } finally {
      setIsLoading(false);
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
          Reset password
        </h2>

        <p className="mt-2 text-center text-xs font-semibold text-slate-500 sm:text-sm">
          Remember your password?{" "}
          <Link
            to="/login"
            className="font-bold text-violet-600 transition hover:text-violet-700 hover:underline"
          >
            Back to login
          </Link>
        </p>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-line bg-white p-7 shadow-[0_12px_40px_rgba(20,20,54,.06)] sm:p-9">
          <div className="mb-6 text-center">
            <p className="text-sm leading-relaxed text-slate-600">
              Enter your account email address. If an account exists, we'll
              send you a verification code.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {(validationError || serverError) && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                <AlertCircle size={16} />
                <span>{validationError || serverError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-extrabold text-brand-950"
              >
                Account email address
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
                    setValidationError(null);
                    setServerError(null);
                  }}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isRateLimited}
              className="btn-primary mt-2 flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold shadow-md hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading
                ? "Sending..."
                : isRateLimited
                  ? `Try again in ${formattedTime}`
                  : "Send Verification Code"}
            </button>

            <Link
              to="/login"
              className="btn-secondary flex w-full items-center justify-center gap-2"
            >
              <ArrowLeft size={16} />
              Return to Login
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}
