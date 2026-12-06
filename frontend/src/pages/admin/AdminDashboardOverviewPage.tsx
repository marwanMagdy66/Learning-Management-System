import { Link } from "react-router";
import {
  AlertCircle,
  BookOpen,
  GraduationCap,
  Info,
  Loader2,
  Presentation,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AdminDashboardLayout } from "@/components/dashboard/AdminDashboardLayout";
import { useAdminCourses } from "@/hooks/useAdminCourses";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { useAuth } from "@/context/AuthContext";
import { formatCoursePrice, formatUpdated } from "@/components/instructor/courseDisplay";

export function AdminDashboardOverviewPage() {
  const { user } = useAuth();
  const {
    users,
    roleCounts,
    isLoading: usersLoading,
    error: usersError,
    retry: retryUsers,
  } = useAdminUsers();
  const {
    courses,
    isLoading: coursesLoading,
    error: coursesError,
    retry: retryCourses,
  } = useAdminCourses();

  const isLoading = usersLoading || coursesLoading;
  const error = usersError || coursesError;

  return (
    <AdminDashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-brand-950">
          Platform Overview
        </h1>
        <p className="mt-1 text-sm text-muted">
          Signed in as {user?.name ?? user?.email ?? "Admin"}. Real-time counts from{" "}
          <code>GET /users</code> and <code>GET /courses</code>.
        </p>
      </div>

      {/* Backend capabilities notice */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <Info size={16} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-xs leading-relaxed text-amber-800">
          <strong>Backend Scope:</strong> Only user directory (<code>/users</code>) and published
          courses (<code>/courses</code>) are exposed to admins. Platform-wide Orders, Payments,
          Revenue, Enrollments, Categories, and Draft course listings do not have admin endpoints
          in the backend and are intentionally omitted.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-3 py-12 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm">Loading platform data…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-bold text-rose-900">Failed to load admin overview</p>
              <p className="mt-1 text-xs text-rose-700">{error}</p>
              <button
                type="button"
                onClick={() => {
                  retryUsers();
                  retryCourses();
                }}
                className="btn-secondary mt-3 inline-flex items-center gap-2 text-xs"
              >
                <RotateCcw size={13} />
                Retry
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Real Backend Metrics */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Total Users"
              value={roleCounts.total}
              icon={<Users size={20} className="text-brand-700" />}
              tone="brand"
            />
            <StatCard
              label="Students"
              value={roleCounts.students}
              icon={<GraduationCap size={20} className="text-violet-600" />}
              tone="violet"
            />
            <StatCard
              label="Instructors"
              value={roleCounts.instructors}
              icon={<Presentation size={20} className="text-amber-600" />}
              tone="amber"
            />
            <StatCard
              label="Admins"
              value={roleCounts.admins}
              icon={<ShieldCheck size={20} className="text-emerald-600" />}
              tone="emerald"
            />
            <StatCard
              label="Published Courses"
              value={courses.length}
              icon={<BookOpen size={20} className="text-sky-600" />}
              tone="sky"
            />
          </div>

          {/* Recent Lists */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Users */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-brand-950">Recent Users</h2>
                <Link to="/admin/users" className="text-xs font-bold text-brand-700 hover:underline">
                  Manage users →
                </Link>
              </div>
              {users.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">No users found.</p>
              ) : (
                <div className="divide-y divide-line">
                  {users.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-brand-950">
                          {item.name}
                        </p>
                        <p className="truncate text-[11px] text-muted">{item.email}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Published Courses */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-brand-950">
                  Recent Published Courses
                </h2>
                <Link
                  to="/admin/courses"
                  className="text-xs font-bold text-brand-700 hover:underline"
                >
                  Manage courses →
                </Link>
              </div>
              {courses.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">No published courses yet.</p>
              ) : (
                <div className="divide-y divide-line">
                  {courses.slice(0, 5).map((course) => (
                    <div key={course.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-brand-950">
                          {course.title}
                        </p>
                        <p className="text-[11px] text-muted">
                          Created {formatUpdated(course.createdAt)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-extrabold text-brand-950">
                        {formatCoursePrice(course.price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </AdminDashboardLayout>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: "brand" | "violet" | "amber" | "emerald" | "sky";
}) {
  const styles: Record<string, string> = {
    brand: "border-brand-200 bg-brand-50/60",
    violet: "border-violet-200 bg-violet-50/70",
    amber: "border-amber-200 bg-amber-50/70",
    emerald: "border-emerald-200 bg-emerald-50/70",
    sky: "border-sky-200 bg-sky-50/70",
  };
  return (
    <div className={`flex items-center gap-4 rounded-2xl border p-5 shadow-soft ${styles[tone]}`}>
      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-extrabold text-brand-950">{value}</p>
      </div>
    </div>
  );
}
