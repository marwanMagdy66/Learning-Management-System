
import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  Loader2,
  Mail,
} from "lucide-react";

import { Brand } from "@/components/Brand";
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/services/apiClient";

export function VerifyResetCodePage() {
  const navigate = useNavigate();
  const location = useLocation();

  // NEW: Receive the email passed from ForgotPasswordPage
  const email =
    (location.state as { email?: string } | null)?.email ?? "";

  // NEW: Store the OTP as six separate digits
  const [code, setCode] = useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // NEW: Keep references to the six input elements for automatic focus
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // NEW: Handle typing in an OTP input
  const handleChange = (value: string, index: number) => {
    // Accept numbers only
    const digits = value.replace(/\D/g, "");

    if (!digits) {
      const updatedCode = [...code];
      updatedCode[index] = "";
      setCode(updatedCode);
      return;
    }

    // Support entering multiple digits in one input
    const updatedCode = [...code];

    digits
      .slice(0, 6 - index)
      .split("")
      .forEach((digit, i) => {
        updatedCode[index + i] = digit;
      });

    setCode(updatedCode);
    setError(null);

    // Move focus to the next empty input
    const nextIndex = Math.min(index + digits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  // NEW: Support pasting the complete OTP
  const handlePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    e.preventDefault();

    const pastedDigits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6 - index);

    if (!pastedDigits) return;

    const updatedCode = [...code];

    pastedDigits.split("").forEach((digit, i) => {
      updatedCode[index + i] = digit;
    });

    setCode(updatedCode);
    setError(null);

    const nextIndex = Math.min(index + pastedDigits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  // NEW: Handle keyboard navigation between inputs
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // NEW: Verify the OTP through the backend
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const enteredCode = code.join("");

    if (enteredCode.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    if (!email) {
      setError("Email information is missing. Please request a new code.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // POST /auth/verify-reset-code
      const response = await authService.verifyResetCode({
        email,
        code: enteredCode,
      });

      // NEW: Pass the reset token securely through router state
      navigate("/reset-password", {
        state: {
          resetToken: response.resetToken,
        },
      });
    } catch (err) {
      setError(
        getErrorMessage(err, "Invalid or expired verification code."),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-12 sm:px-6 lg:px-8">
      {/* Background decorations - consistent with other auth pages */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="hero-grid absolute inset-0 opacity-40" />
        <div className="absolute left-1/2 top-10 size-96 -translate-x-1/2 rounded-full bg-violet-400/15 blur-3xl" />
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Brand />
        </div>

        <h2 className="mt-6 text-center text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
          Verify your email
        </h2>

        <p className="mt-2 text-center text-xs font-semibold text-slate-500 sm:text-sm">
          Enter the verification code sent to your email.
        </p>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-line bg-white p-7 shadow-[0_12px_40px_rgba(20,20,54,.06)] sm:p-9">
          {/* NEW: Display the email receiving the OTP */}
          <div className="mb-7 flex items-center justify-center gap-2 text-sm text-slate-600">
            <Mail size={17} className="text-violet-600" />
            <span className="font-semibold">{email || "Email not provided"}</span>
          </div>

          {!email ? (
            // NEW: Handle cases where the user opens this page directly
            <div className="space-y-4 text-center">
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle size={16} />
                <span>
                  Email information is missing. Please request a new code.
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
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center">
                <div className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-violet-100 text-violet-600">
                  <ShieldCheck size={28} />
                </div>

                <h3 className="text-base font-extrabold text-brand-950">
                  Enter verification code
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  We sent a 6-digit code to your email address.
                </p>
              </div>

              {/* NEW: Six separate OTP input fields */}
              <div className="flex justify-center gap-2 sm:gap-3" dir="ltr">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      inputRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    pattern="[0-9]*"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleChange(e.target.value, index)}
                    onPaste={(e) => handlePaste(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="h-12 w-10 rounded-xl border border-line bg-slate-50 text-center text-lg font-extrabold text-brand-950 outline-none transition focus:border-violet-600 focus:bg-white focus:ring-2 focus:ring-violet-600/10 sm:h-14 sm:w-12 sm:text-xl"
                    aria-label={`Verification digit ${index + 1}`}
                    disabled={isLoading}
                  />
                ))}
              </div>

              {/* NEW: Display verification errors */}
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {/* NEW: Submit verification request */}
              <button
                type="submit"
                disabled={isLoading || code.join("").length !== 6}
                className="btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold shadow-md hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify Code"
                )}
              </button>

              <Link
                to="/forgot-password"
                className="btn-secondary flex w-full items-center justify-center gap-2"
              >
                <ArrowLeft size={16} />
                Back to Forgot Password
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
