import { useState } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  RotateCcw,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import { StudentDashboardLayout } from "@/components/dashboard/StudentDashboardLayout";

export function StudentProfilePage() {
  const { user, refreshProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setUpdateSuccess(false);
    setUpdateError(null);

    try {
      await authService.updateMyAccount({
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      setUpdateSuccess(true);
      await refreshProfile();
    } catch (err: unknown) {
      let msg = "Failed to update profile";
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
      setUpdateError(msg);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <StudentDashboardLayout>
      <div className="max-w-3xl space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
            Account Profile
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Manage your personal profile details and authenticated account settings.
          </p>
        </div>

        {updateSuccess && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
            <CheckCircle2 size={18} className="text-emerald-600" />
            <span>Profile successfully updated!</span>
          </div>
        )}

        {updateError && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
            <AlertCircle size={18} className="text-rose-600" />
            <span>{updateError}</span>
          </div>
        )}

        <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-9">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Account Role Badge */}
            <div className="flex items-center justify-between rounded-2xl border border-line bg-slate-50/70 p-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Assigned Platform Role
                </p>
                <p className="mt-1 text-sm font-extrabold text-brand-950">
                  {user?.role} Access
                </p>
              </div>
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                Verified Role
              </span>
            </div>

            {/* Email (Readonly according to primary identity) */}
            <div>
              <label htmlFor="email" className="block text-xs font-extrabold text-brand-950">
                Email address
              </label>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail size={16} />
                </span>
                <input
                  id="email"
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-line bg-slate-100/70 py-3 pl-10 pr-4 text-xs font-semibold text-slate-500 sm:text-sm"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Email is tied to your login identity.
              </p>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-extrabold text-brand-950">
                Full name
              </label>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User size={16} />
                </span>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-xs font-semibold text-brand-950 outline-none transition focus:border-violet-600 sm:text-sm"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-xs font-extrabold text-brand-950">
                Phone number (optional)
              </label>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Phone size={16} />
                </span>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +20 100 000 0000"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-xs font-semibold text-brand-950 outline-none transition focus:border-violet-600 sm:text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isUpdating}
                className="btn-primary min-h-11 px-6 text-xs font-bold"
              >
                {isUpdating ? "Saving changes..." : "Save Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </StudentDashboardLayout>
  );
}
