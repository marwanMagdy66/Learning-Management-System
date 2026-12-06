import { useAuth } from "@/context/AuthContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BookOpen, GraduationCap, Clock, Award } from "lucide-react";
import { Link } from "react-router";

export function StudentDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />
      <main className="container-page flex-1 pb-20 pt-32">
        <div className="rounded-3xl border border-line bg-white p-8 shadow-soft sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700">
                <GraduationCap size={14} /> Student Workspace
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-brand-950 sm:text-3xl">
                Welcome back, {user?.email}
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Role: <span className="font-bold text-violet-600">{user?.role}</span> • Account ID: {user?.id}
              </p>
            </div>
            <Link to="/courses" className="btn-primary">
              <BookOpen size={16} /> Browse Courses
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-slate-50/50 p-5">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
                  <BookOpen size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400">Enrolled Courses</p>
                  <p className="text-lg font-extrabold text-brand-950">Active</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-slate-50/50 p-5">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-sky-100 text-sky-700">
                  <Clock size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400">Hours Completed</p>
                  <p className="text-lg font-extrabold text-brand-950">In Progress</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-slate-50/50 p-5">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Award size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400">Certificates</p>
                  <p className="text-lg font-extrabold text-brand-950">Ready to Earn</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function InstructorDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />
      <main className="container-page flex-1 pb-20 pt-32">
        <div className="rounded-3xl border border-line bg-white p-8 shadow-soft sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700">
            Instructor Studio
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-brand-950 sm:text-3xl">
            Instructor Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Signed in as: <strong className="text-brand-900">{user?.email}</strong> ({user?.role})
          </p>
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <p className="text-sm font-semibold text-slate-600">
              Instructor course management, curriculum editing, and analytics will be connected in
              subsequent phases.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />
      <main className="container-page flex-1 pb-20 pt-32">
        <div className="rounded-3xl border border-line bg-white p-8 shadow-soft sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-extrabold text-rose-700">
            Administration Portal
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-brand-950 sm:text-3xl">
            System Administration
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Administrator: <strong className="text-brand-900">{user?.email}</strong> ({user?.role})
          </p>
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <p className="text-sm font-semibold text-slate-600">
              User management, platform auditing, and administrative controls are protected and restricted to the ADMIN role.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
