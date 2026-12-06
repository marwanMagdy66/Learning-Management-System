import { BookOpen, CheckCircle2, Star, Users } from "lucide-react";
import type { CourseDetail } from "@/data/courseDetails";

type CourseInstructorSectionProps = {
  instructor: CourseDetail["instructorDetails"];
};

export function CourseInstructorSection({ instructor }: CourseInstructorSectionProps) {
  if (!instructor) return null;

  return (
    <section id="instructor" className="scroll-mt-28 space-y-6">
      <h2 className="text-xl font-extrabold tracking-tight text-brand-950 sm:text-2xl">
        About the instructor
      </h2>

      <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_4px_24px_rgba(20,20,54,.03)]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* Instructor Avatar with badge */}
          <div className="relative shrink-0">
            {instructor.avatar ? (
              <img
                src={instructor.avatar}
                alt={instructor.name}
                className="size-24 rounded-2xl border-2 border-white object-cover shadow-card sm:size-28"
              />
            ) : (
              <div className="grid size-24 place-items-center rounded-2xl bg-violet-100 text-2xl font-bold text-violet-700 sm:size-28">
                {instructor.name.charAt(0).toUpperCase()}
              </div>
            )}
            <span
              className="absolute -bottom-2 -right-2 grid size-7 place-items-center rounded-full bg-violet-600 text-white shadow"
              title="Verified Instructor"
            >
              <CheckCircle2 size={16} />
            </span>
          </div>

          {/* Details & stats */}
          <div className="flex-1 space-y-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-brand-950 sm:text-xl">
                  {instructor.name}
                </h3>
                <span className="rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-violet-700">
                  Lead Instructor
                </span>
              </div>
              {instructor.specialty && (
                <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">
                  {instructor.specialty}
                </p>
              )}
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line/70 py-3 text-xs sm:text-sm">
              {instructor.rating && (
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <Star size={16} fill="#F6B94B" className="text-amber-400" />
                  <span>{instructor.rating.toFixed(1)} Instructor Rating</span>
                </div>
              )}

              {instructor.studentsCount && (
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <Users size={16} className="text-violet-600" />
                  <span>{instructor.studentsCount} Students</span>
                </div>
              )}

              {instructor.coursesCount && (
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <BookOpen size={16} className="text-violet-600" />
                  <span>{instructor.coursesCount} Courses</span>
                </div>
              )}
            </div>

            {/* Bio */}
            {instructor.bio && (
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm sm:leading-7">
                {instructor.bio}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
