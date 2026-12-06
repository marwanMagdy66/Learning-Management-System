import { Link, useNavigate } from "react-router";
import { ShieldAlert, ArrowLeft, Home, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export function UnauthorizedPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />

      <main className="container-page flex flex-1 flex-col items-center justify-center pb-20 pt-36 text-center">
        <div className="grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-600 sm:size-20">
          <ShieldAlert size={36} />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
          Access Restricted
        </h1>

        <p className="mt-3 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
          You do not have the required permissions to view this resource. Your current account role
          is{" "}
          <span className="rounded bg-violet-100 px-2 py-0.5 font-bold text-violet-700">
            {user?.role || "GUEST"}
          </span>
          .
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary">
            <ArrowLeft size={16} /> Go Back
          </button>
          <Link to="/" className="btn-primary">
            <Home size={16} /> Home Page
          </Link>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-xs font-bold text-slate-600 transition hover:bg-slate-50 hover:text-rose-600"
          >
            <LogOut size={15} /> Switch Account
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
