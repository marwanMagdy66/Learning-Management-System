import { useState } from "react";
import { Clock3, Heart, Play, Star, BookOpen } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";
import type { CourseCardModel } from "@/types";

// Default placeholder thumbnail if not provided by backend or static item
const DEFAULT_COURSE_THUMBNAIL =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85";

interface CourseCardProps {
  course: CourseCardModel;
}

export function CourseCard({ course }: CourseCardProps) {
  const [saved, setSaved] = useState(false);

  // Normalize data with graceful fallbacks
  const title = course.title || "Untitled Course";
  const price = typeof course.price === "number" ? course.price : Number(course.price) || 0;
  const currencySymbol = course.currency === "EGP" ? "EGP " : course.currency || "$";
  const instructor = course.instructorName || course.instructor || "Instructor";
  const image = course.thumbnailUrl || course.image || DEFAULT_COURSE_THUMBNAIL;
  const avatar = course.instructorAvatar || course.avatar;
  const lessons = typeof course.lessonsCount === "number" ? course.lessonsCount : course.lessons;
  const reviews = course.reviewCount || course.reviews;
  const hasMetaPills = Boolean(course.level || course.duration || lessons !== undefined);

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.22 }}
      className="group overflow-hidden rounded-2xl border border-line bg-white shadow-[0_4px_20px_rgba(20,20,54,.04)] hover:shadow-card"
    >
      <div className="relative overflow-hidden">
        <Link to={`/courses/${course.id}`} className="block">
          <img
            src={image}
            alt={title}
            className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.035]"
          />
        </Link>
        {course.category && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-brand-900 shadow-sm backdrop-blur">
            {course.category}
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setSaved(!saved);
          }}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/95 text-brand-900 shadow-sm transition hover:scale-105"
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={saved}
        >
          <Heart
            size={16}
            fill={saved ? "#6944f5" : "none"}
            className={saved ? "text-violet-600" : ""}
          />
        </button>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2">
          {avatar ? (
            <img
              src={avatar}
              alt={instructor}
              className="size-7 rounded-full object-cover"
            />
          ) : (
            <div className="grid size-7 place-items-center rounded-full bg-violet-100 text-[11px] font-bold text-violet-700">
              {instructor.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-[11px] font-semibold text-slate-500">{instructor}</span>
        </div>
        <Link
          to={`/courses/${course.id}`}
          className="mt-3 block min-h-12 text-left text-[15px] font-extrabold leading-6 text-brand-950 transition hover:text-violet-600 line-clamp-2"
        >
          {title}
        </Link>

        {hasMetaPills ? (
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-400">
            {course.level && <span>{course.level}</span>}
            {course.duration && (
              <span className="flex items-center gap-1">
                <Clock3 size={12} />
                {course.duration}
              </span>
            )}
            {typeof lessons === "number" && (
              <span className="flex items-center gap-1">
                <Play size={11} />
                {lessons} lessons
              </span>
            )}
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-1 text-[10px] font-semibold text-slate-400">
            <BookOpen size={12} />
            <span>Comprehensive Curriculum</span>
          </div>
        )}

        <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
          <div className="flex items-center gap-1 text-xs font-extrabold">
            {course.rating ? (
              <>
                <Star size={14} fill="#F6B94B" className="text-amber-400" />
                {course.rating}
                {reviews && (
                  <span className="font-medium text-slate-400">({reviews})</span>
                )}
              </>
            ) : (
              <span className="text-[11px] font-semibold text-violet-600">Featured Course</span>
            )}
          </div>
          <div className="text-right">
            <span className="text-base font-extrabold text-brand-950">
              {price === 0 ? "Free" : `${currencySymbol}${price}`}
            </span>
            {Boolean(course.originalPrice && course.originalPrice > price) && (
              <span className="ml-2 text-[11px] text-slate-400 line-through">
                {currencySymbol}
                {course.originalPrice}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
