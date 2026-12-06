import { Link } from "react-router";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStudentDashboard } from "@/hooks/useStudentDashboard";
import { StudentDashboardLayout } from "@/components/dashboard/StudentDashboardLayout";
import { EnrolledCourseCard } from "@/components/dashboard/EnrolledCourseCard";

export function StudentDashboardOverviewPage() {
  const { user } = useAuth();
  const {
    enrolledCourses,
    totalEnrolled,
    inProgressCount,
    completedCount,
    continueLearningCourse,
    isLoading,
    error,
    retry,
  } = useStudentDashboard();

  return (
    <StudentDashboardLayout>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-brand-950 p-6 text-white shadow-soft sm:p-9">
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-20" />
          <div className="absolute right-0 top-0 size-72 rounded-full bg-violet-600/20 blur-3xl" />

          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-300">
              <Sparkles size={12} /> Student Workspace
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
              Welcome back, {user?.name || user?.email?.split("@")[0] || "Student"}!
            </h1>
            <p className="text-xs leading-relaxed text-white/70 sm:text-sm">
              Keep learning and build practical mastery. Track your lessons, course progress, and
              verified completion milestones.
            </p>
          </div>
        </div>

        {/* API Error State */}
        {error && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/80 p-5 sm:flex-row sm:p-6">
            <div className="flex items-center gap-3 text-xs font-semibold text-rose-800 sm:text-sm">
              <AlertCircle size={20} className="shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
            <button
              onClick={retry}
              className="btn-primary inline-flex shrink-0 items-center gap-2 px-4 py-2 text-xs"
            >
              <RotateCcw size={14} /> Retry
            </button>
          </div>
        )}

        {/* Real Overview Statistics Cards */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-xl bg-violet-100 text-violet-700">
                <BookOpen size={22} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">Enrolled Courses</p>
                <p className="text-2xl font-extrabold text-brand-950">
                  {isLoading ? "..." : totalEnrolled}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-xl bg-sky-100 text-sky-700">
                <Clock size={22} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">In Progress</p>
                <p className="text-2xl font-extrabold text-brand-950">
                  {isLoading ? "..." : inProgressCount}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">Completed Courses</p>
                <p className="text-2xl font-extrabold text-brand-950">
                  {isLoading ? "..." : completedCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Continue Learning Section */}
        {continueLearningCourse && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-brand-950 sm:text-xl">
                Continue Learning
              </h2>
              <Link
                to="/student/my-courses"
                className="text-xs font-bold text-violet-600 hover:underline"
              >
                View all courses
              </Link>
            </div>

            <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-7">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-violet-700">
                      Active Course
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Instructor: {continueLearningCourse.instructorName}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-brand-950">
                    {continueLearningCourse.title}
                  </h3>
                  <p className="max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {continueLearningCourse.description || "Continue where you left off."}
                  </p>
                </div>

                <div className="w-full shrink-0 space-y-3 lg:w-72">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-slate-600">Progress</span>
                    <span className="text-brand-950">
                      {continueLearningCourse.completedLessons}/
                      {continueLearningCourse.totalLessons} lessons (
                      {continueLearningCourse.progressPercentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all duration-500"
                      style={{ width: `${continueLearningCourse.progressPercentage}%` }}
                    />
                  </div>
                  <Link
                    to={`/learn/${continueLearningCourse.courseId}`}
                    className="btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-xs font-extrabold shadow-sm"
                  >
                    <Play size={13} fill="currentColor" />
                    <span>Resume Course</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Recent Enrolled Courses List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-950 sm:text-xl">
              My Learning Path
            </h2>
            {totalEnrolled > 0 && (
              <Link
                to="/student/my-courses"
                className="flex items-center gap-1 text-xs font-bold text-violet-600 hover:underline"
              >
                <span>All {totalEnrolled} courses</span>
                <ArrowRight size={13} />
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-line bg-white"
                />
              ))}
            </div>
          ) : totalEnrolled === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-violet-50 text-violet-600">
                <GraduationCap size={28} />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-brand-950">
                No courses enrolled yet
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
                Explore our catalog to find practical, industry-grade courses and start building your
                skills.
              </p>
              <Link to="/courses" className="btn-primary mt-6 inline-flex items-center gap-2">
                <Compass size={15} /> Browse Courses
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {enrolledCourses.slice(0, 3).map((course) => (
                <EnrolledCourseCard key={course.enrollmentId} course={course} />
              ))}
            </div>
          )}
        </section>
      </div>
    </StudentDashboardLayout>
  );
}
