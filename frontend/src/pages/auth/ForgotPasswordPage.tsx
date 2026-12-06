import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Mail, AlertCircle, Info, CheckCircle2 } from "lucide-react";
import { Brand } from "@/components/Brand";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed || !emailRegex.test(trimmed)) {
      setValidationError("Please enter a valid email address.");
      return;
    }
    setValidationError(null);
    setSubmitted(true);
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
          {/* Notice informing user about current backend status */}
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-800">
            <Info size={17} className="mt-0.5 shrink-0 text-amber-600" />
            <div className="leading-relaxed">
              <strong>Backend Notice:</strong> Automated email password reset is not currently
              provisioned on the backend REST API. If you need assistance with your credentials,
              please contact your system administrator.
            </div>
          </div>

          {submitted ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="text-base font-extrabold text-brand-950">
                Request Recorded
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                If an account with <strong>{email}</strong> exists, instructions will be sent once
                email recovery is enabled on this instance.
              </p>
              <Link to="/login" className="btn-secondary mt-4 inline-flex items-center gap-2">
                <ArrowLeft size={16} /> Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {validationError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  <AlertCircle size={16} />
                  <span>{validationError}</span>
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-xs font-extrabold text-brand-950">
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
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10 sm:text-sm"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary mt-2 flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold shadow-md hover:shadow-lg"
              >
                Send Reset Link
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
