import { Link } from "react-router";
import { BookOpen, Play, CheckCircle2, Award, Clock } from "lucide-react";
import type { EnrolledCourseWithProgress } from "@/hooks/useStudentDashboard";

// Fallback course image
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80";

export function EnrolledCourseCard({ course }: { course: EnrolledCourseWithProgress }) {
  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition hover:border-violet-200 hover:shadow-card">
      <div>
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
          <img
            src={DEFAULT_IMAGE}
            alt={course.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
            <span className="rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-extrabold uppercase backdrop-blur">
              {course.isCompleted ? (
                <span className="text-emerald-400">Completed</span>
              ) : course.isInProgress ? (
                <span className="text-violet-300">In Progress</span>
              ) : (
                <span>Not Started</span>
              )}
            </span>
            <span className="text-[11px] font-bold text-white/90">
              {course.progressPercentage}%
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold text-slate-400">{course.instructorName}</p>
          <Link
            to={`/courses/${course.courseId}`}
            className="mt-1 block text-sm font-extrabold text-brand-950 transition hover:text-violet-600 line-clamp-2"
          >
            {course.title}
          </Link>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Course Progress</span>
              <span>
                {course.completedLessons}/{course.totalLessons} lessons
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  course.isCompleted ? "bg-emerald-500" : "bg-violet-600"
                }`}
                style={{ width: `${course.progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-line/70 p-4">
        <Link
          to={`/learn/${course.courseId}`}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
            course.isCompleted
              ? "border border-line bg-white text-brand-900 hover:border-violet-200 hover:bg-violet-50"
              : "bg-brand-900 text-white hover:bg-violet-600 shadow-sm"
          }`}
        >
          {course.isCompleted ? (
            <>
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>Review Course</span>
            </>
          ) : (
            <>
              <Play size={13} fill="currentColor" />
              <span>{course.progressPercentage > 0 ? "Continue Learning" : "Start Course"}</span>
            </>
          )}
        </Link>
      </div>
    </article>
  );
}
