
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { GoogleLogin } from "@react-oauth/google";

import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Check,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { Brand } from "@/components/Brand";

export function RegisterPage() {
  const navigate = useNavigate();

  const {
    register,
    loginWithGoogle,
    isLoading,
    error,
    clearError,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    clearError();
    setValidationError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedName.length < 3) {
      setValidationError("Full name must be at least 3 characters long.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    if (!password || password.length < 8) {
      setValidationError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    try {
      await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      navigate("/", { replace: true });
    } catch {
      // Error handled by AuthContext.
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

      const defaultDashboard =
        authenticatedUser.role === "ADMIN"
          ? "/admin/dashboard"
          : authenticatedUser.role === "INSTRUCTOR"
            ? "/instructor/dashboard"
            : "/student/dashboard";

      navigate(defaultDashboard, { replace: true });
    } catch {
      // Error handled by AuthContext.
    }
  };

  const hasMinLength = password.length >= 8;

  const passwordsMatch =
    Boolean(password) &&
    Boolean(confirmPassword) &&
    password === confirmPassword;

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
          Create your account
        </h2>

        <p className="mt-2 text-center text-xs font-semibold text-slate-500 sm:text-sm">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-violet-600 transition hover:text-violet-700 hover:underline"
          >
            Sign in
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

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="name"
                className="block text-xs font-extrabold text-brand-950"
              >
                Full name
              </label>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User size={17} />
                </span>

                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g. Alex Johnson"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                  required
                />
              </div>
            </div>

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
              <label
                htmlFor="password"
                className="block text-xs font-extrabold text-brand-950"
              >
                Password
              </label>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={17} />
                </span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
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

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-extrabold text-brand-950"
              >
                Confirm password
              </label>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={17} />
                </span>

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-11 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-600"
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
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

            {/* Password quality cues */}
            <div className="space-y-1.5 pt-1 text-[11px] font-semibold text-slate-500">
              <div className="flex items-center gap-1.5">
                <span
                  className={`grid size-3.5 place-items-center rounded-full ${
                    hasMinLength
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {hasMinLength ? (
                    <Check size={9} strokeWidth={3} />
                  ) : null}
                </span>

                <span>At least 8 characters</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`grid size-3.5 place-items-center rounded-full ${
                    passwordsMatch
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {passwordsMatch ? (
                    <Check size={9} strokeWidth={3} />
                  ) : null}
                </span>

                <span>Passwords match</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary mt-4 flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold shadow-md hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Google Sign Up */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-line" />
            <span className="text-xs font-semibold text-slate-400">
              OR SIGN UP WITH
            </span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <div className="flex justify-center">
            {isLoading ? (
              <div className="text-sm font-semibold text-slate-500">
                Creating account...
              </div>
            ) : (
              <GoogleLogin
                onSuccess={(response) =>
                  handleGoogleSuccess(response.credential)
                }
                onError={() =>
                  setValidationError(
                    "Google sign-up failed. Please try again."
                  )
                }
                theme="outline"
                size="large"
                text="signup_with"
                shape="rectangular"
                width="280"
              />
            )}
          </div>

          <div className="mt-6 border-t border-line/80 pt-5 text-center">
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400">
              <Sparkles size={13} className="text-violet-500" />
              Join thousands of students and instructors
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
