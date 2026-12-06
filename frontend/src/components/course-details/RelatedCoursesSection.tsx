import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { CourseCard } from "@/components/CourseCard";
import { courses } from "@/data/landing";
import type { CourseDetail } from "@/data/courseDetails";

type RelatedCoursesSectionProps = {
  currentCourse: CourseDetail;
};

export function RelatedCoursesSection({ currentCourse }: RelatedCoursesSectionProps) {
  // Find courses in the same category or other popular courses
  const sameCategory = courses.filter(
    (c) => c.id !== currentCourse.id && c.category === currentCourse.category,
  );
  const otherCourses = courses.filter(
    (c) => c.id !== currentCourse.id && c.category !== currentCourse.category,
  );
  const related = [...sameCategory, ...otherCourses].slice(0, 3);

  return (
    <section className="border-t border-line bg-white/50 py-16">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Explore more</span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
              Learners also enrolled in
            </h2>
          </div>
          <Link
            to={`/courses?category=${encodeURIComponent(currentCourse.category)}`}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-violet-600 transition hover:gap-2 hover:underline"
          >
            More in {currentCourse.category} <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}
