
import { useState } from "react";
import { Link, useLocation } from "react-router";
import {
  ArrowLeft,
  AlertCircle,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import { Brand } from "@/components/Brand";
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/services/apiClient";

export function ResetPasswordPage() {
  const location = useLocation();

  // NEW: Receive resetToken from VerifyResetCodePage
  const resetToken =
    (location.state as { resetToken?: string } | null)?.resetToken ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // NEW: Validate and submit the new password
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);

    // Check whether the reset token exists
    if (!resetToken) {
      setError("Reset session is missing. Please verify your email again.");
      return;
    }

    // Match backend minimum password length
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    // Check password confirmation
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      // NEW: Call POST /auth/reset-password
      await authService.resetPassword({
        resetToken,
        newPassword,
      });

      // NEW: Show success state after the backend confirms the reset
      setIsSuccess(true);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to reset your password. Please try again."),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-12 sm:px-6 lg:px-8">
      {/* Background decorations */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="hero-grid absolute inset-0 opacity-40" />
        <div className="absolute left-1/2 top-10 size-96 -translate-x-1/2 rounded-full bg-violet-400/15 blur-3xl" />
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Brand />
        </div>

        <h2 className="mt-6 text-center text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
          Create new password
        </h2>

        <p className="mt-2 text-center text-xs font-semibold text-slate-500 sm:text-sm">
          Choose a strong password for your account.
        </p>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-line bg-white p-7 shadow-[0_12px_40px_rgba(20,20,54,.06)] sm:p-9">

          {/* NEW: Success state */}
          {isSuccess ? (
            <div className="space-y-5 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={30} />
              </div>

              <h3 className="text-lg font-extrabold text-brand-950">
                Password Reset Successful!
              </h3>

              <p className="text-sm leading-relaxed text-slate-600">
                Your password has been updated successfully.
                You can now log in using your new password.
              </p>

              <Link
                to="/login"
                className="btn-primary flex w-full items-center justify-center gap-2 py-3.5"
              >
                Go to Login
                <ArrowLeft size={16} className="rotate-180" />
              </Link>
            </div>
          ) : !resetToken ? (

            // NEW: Handle missing reset token
            <div className="space-y-5 text-center">
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-left text-xs font-semibold text-rose-700">
                <AlertCircle size={17} className="shrink-0" />
                <span>
                  Reset session is missing or expired. Please start the
                  password recovery process again.
                </span>
              </div>

              <Link
                to="/forgot-password"
                className="btn-primary flex w-full items-center justify-center gap-2 py-3.5"
              >
                Request a new code
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="text-center">
                <div className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-violet-100 text-violet-600">
                  <LockKeyhole size={27} />
                </div>

                <h3 className="text-base font-extrabold text-brand-950">
                  Set your new password
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  Your password must contain at least 8 characters.
                </p>
              </div>

              {/* NEW: New password input */}
              <div>
                <label
                  htmlFor="newPassword"
                  className="block text-xs font-extrabold text-brand-950"
                >
                  New Password
                </label>

                <div className="relative mt-2">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <LockKeyhole size={17} />
                  </span>

                  <input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder="Enter new password"
                    minLength={8}
                    required
                    disabled={isLoading}
                    className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-11 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-violet-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* NEW: Confirm password input */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-extrabold text-brand-950"
                >
                  Confirm New Password
                </label>

                <div className="relative mt-2">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <LockKeyhole size={17} />
                  </span>

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder="Confirm new password"
                    required
                    disabled={isLoading}
                    className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-11 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-violet-600"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {/* NEW: Display validation and backend errors */}
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {/* NEW: Submit reset password request */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold shadow-md hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
