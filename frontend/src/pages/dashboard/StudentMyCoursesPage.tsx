import { useState, useMemo } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  RotateCcw,
  Search,
} from "lucide-react";
import { useStudentDashboard } from "@/hooks/useStudentDashboard";
import { StudentDashboardLayout } from "@/components/dashboard/StudentDashboardLayout";
import { EnrolledCourseCard } from "@/components/dashboard/EnrolledCourseCard";

type CourseTab = "all" | "in-progress" | "completed";

export function StudentMyCoursesPage() {
  const { enrolledCourses, isLoading, error, retry } = useStudentDashboard();
  const [activeTab, setActiveTab] = useState<CourseTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCourses = useMemo(() => {
    let list = enrolledCourses;

    // Filter by tab
    if (activeTab === "in-progress") {
      list = list.filter((c) => c.isInProgress);
    } else if (activeTab === "completed") {
      list = list.filter((c) => c.isCompleted);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.instructorName.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q),
      );
    }

    return list;
  }, [enrolledCourses, activeTab, searchQuery]);

  const allCount = enrolledCourses.length;
  const inProgressCount = enrolledCourses.filter((c) => c.isInProgress).length;
  const completedCount = enrolledCourses.filter((c) => c.isCompleted).length;

  return (
    <StudentDashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
            My Enrolled Courses
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Access your courses, review lessons, and follow your progress.
          </p>
        </div>

        {/* Error message */}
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

        {/* Search & Tabs Controls */}
        <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("all")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                activeTab === "all"
                  ? "bg-brand-900 text-white shadow-sm"
                  : "border border-line bg-white text-slate-600 hover:border-violet-200"
              }`}
            >
              <BookOpen size={14} />
              <span>All ({allCount})</span>
            </button>

            <button
              onClick={() => setActiveTab("in-progress")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                activeTab === "in-progress"
                  ? "bg-brand-900 text-white shadow-sm"
                  : "border border-line bg-white text-slate-600 hover:border-violet-200"
              }`}
            >
              <Clock size={14} />
              <span>In Progress ({inProgressCount})</span>
            </button>

            <button
              onClick={() => setActiveTab("completed")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                activeTab === "completed"
                  ? "bg-brand-900 text-white shadow-sm"
                  : "border border-line bg-white text-slate-600 hover:border-violet-200"
              }`}
            >
              <CheckCircle2 size={14} />
              <span>Completed ({completedCount})</span>
            </button>
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search my courses..."
              className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-4 text-xs font-semibold outline-none transition placeholder:text-slate-400 focus:border-violet-600"
            />
          </div>
        </div>

        {/* Content list */}
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-line bg-white"
              />
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-violet-50 text-violet-600">
              <BookOpen size={26} />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-brand-950">
              {activeTab === "completed"
                ? "No completed courses yet"
                : activeTab === "in-progress"
                ? "No courses currently in progress"
                : "No matching courses found"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
              {activeTab === "completed"
                ? "Finish all lectures in an enrolled course to see your completed accomplishments here."
                : allCount === 0
                ? "You haven't enrolled in any courses yet. Browse our marketplace to get started."
                : "Try clearing your search query or switching tabs."}
            </p>
            {allCount === 0 && (
              <Link to="/courses" className="btn-primary mt-6 inline-flex items-center gap-2">
                <Compass size={15} /> Discover Courses
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <EnrolledCourseCard key={course.enrollmentId} course={course} />
            ))}
          </div>
        )}
      </div>
    </StudentDashboardLayout>
  );
}
