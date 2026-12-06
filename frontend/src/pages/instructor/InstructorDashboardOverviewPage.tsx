import { Link } from "react-router";
import { BookOpen, PlusCircle, Eye, AlertCircle, Loader2 } from "lucide-react";
import { InstructorDashboardLayout } from "@/components/dashboard/InstructorDashboardLayout";
import { useInstructorCourses } from "@/hooks/useInstructorCourses";
import { useAuth } from "@/context/AuthContext";

export function InstructorDashboardOverviewPage() {
  const { user } = useAuth();
  const { courses, publishedCount, sessionDraftCount, isLoading, error, retry } =
    useInstructorCourses();

  const greeting = `Welcome back, ${user?.name ?? user?.email?.split("@")[0] ?? "Instructor"}!`;

  return (
    <InstructorDashboardLayout>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-brand-950">{greeting}</h1>
        <p className="mt-1 text-sm text-muted">Here's an overview of your Instructor Studio.</p>
      </div>

      {/* API limitation notice */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-xs text-amber-800">
          <strong>Note:</strong> The backend <code>GET /courses</code> endpoint only returns{" "}
          <strong>published</strong> courses. Drafts created in this browser session are shown
          alongside your published courses, while older drafts from previous sessions are not
          listable via the current API.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-3 py-10 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm">Loading your data…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <p className="text-sm font-bold text-rose-800">Failed to load data</p>
          <p className="mt-1 text-xs text-rose-600">{error}</p>
          <button onClick={retry} className="btn-secondary mt-3 text-xs">
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Published Courses"
              value={publishedCount}
              icon={<Eye size={22} className="text-green-600" />}
              color="green"
            />
            <StatCard
              label="Session Drafts"
              value={sessionDraftCount}
              icon={<BookOpen size={22} className="text-violet-600" />}
              color="violet"
            />
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quick Action
                </p>
                <p className="mt-1 text-sm font-extrabold text-brand-950">Create a new course</p>
              </div>
              <Link
                to="/instructor/courses/new"
                className="btn-primary flex shrink-0 items-center gap-2 px-4 py-2 text-xs"
              >
                <PlusCircle size={15} />
                New Course
              </Link>
            </div>
          </div>

          {/* Recent courses */}
          {courses.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-brand-950">Recent Courses</h2>
                <Link
                  to="/instructor/courses"
                  className="text-xs font-bold text-brand-700 hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="space-y-3">
                {courses.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-brand-950">{c.title}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        EGP {Number(c.price).toFixed(2)} ·{" "}
                        <span
                          className={
                            c.status === "PUBLISHED"
                              ? "text-green-600"
                              : c.status === "ARCHIVED"
                                ? "text-slate-400"
                                : "text-amber-600"
                          }
                        >
                          {c.status}
                        </span>
                      </p>
                    </div>
                    <Link
                      to={`/instructor/courses/${c.id}/edit`}
                      className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                    >
                      Edit
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </InstructorDashboardLayout>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: "green" | "violet" | "rose";
}) {
  const bg: Record<string, string> = {
    green: "bg-green-50 border-green-200",
    violet: "bg-violet-50 border-violet-200",
    rose: "bg-rose-50 border-rose-200",
  };
  return (
    <div className={`flex items-center gap-4 rounded-2xl border p-5 shadow-soft ${bg[color] ?? "bg-white border-line"}`}>
      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-0.5 text-3xl font-extrabold text-brand-950">{value}</p>
      </div>
    </div>
  );
}
