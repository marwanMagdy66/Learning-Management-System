import { useState } from "react";
import {
  Calendar,
  Check,
  ChevronRight,
  Globe,
  Heart,
  Play,
  Share2,
  Sparkles,
  Star,
  Subtitles,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import type { CourseDetail } from "@/data/courseDetails";

type CourseHeroProps = {
  course: CourseDetail;
  onOpenPreview: () => void;
};

export function CourseHero({ course, onOpenPreview }: CourseHeroProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="relative overflow-hidden bg-brand-950 pb-12 pt-28 text-white lg:pb-16 lg:pt-32">
      {/* Background decorations */}
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-20" />
      <div className="absolute right-0 top-1/4 -z-0 size-[500px] rounded-full bg-violet-600/15 blur-[120px]" />
      <div className="absolute left-[-10%] top-20 -z-0 size-[400px] rounded-full bg-sky-500/10 blur-[100px]" />

      <div className="container-page relative z-10">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-white/60"
        >
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <ChevronRight size={13} className="text-white/30" />
          <Link to="/courses" className="transition hover:text-white">
            Courses
          </Link>
          <ChevronRight size={13} className="text-white/30" />
          <Link
            to={`/courses?category=${encodeURIComponent(course.category)}`}
            className="text-violet-300 transition hover:text-white"
          >
            {course.category}
          </Link>
          <ChevronRight size={13} className="hidden text-white/30 sm:inline" />
          <span className="hidden max-w-xs truncate text-white/40 sm:inline">
            {course.title}
          </span>
        </nav>

        {/* Hero Grid layout: left side content, right side preview on mobile */}
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px]">
          {/* Main Info Column */}
          <div className="space-y-6">
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 px-3 py-1 text-xs font-extrabold text-violet-300 ring-1 ring-inset ring-violet-400/30">
                <Sparkles size={12} /> {course.category}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/80">
                {course.level} Level
              </span>
              {course.rating >= 4.8 && (
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300 ring-1 ring-inset ring-amber-400/30">
                  Bestseller
                </span>
              )}
            </div>

            {/* Course Headline */}
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">
              {course.title}
            </h1>

            {/* Subtitle */}
            <p className="max-w-3xl text-sm leading-relaxed text-white/70 sm:text-base sm:leading-7">
              {course.headline}
            </p>

            {/* Ratings & Social Proof stats */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              {course.rating ? (
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-1 font-extrabold text-amber-300">
                    <Star size={17} fill="#F6B94B" className="text-amber-400" />
                    <span>{course.rating.toFixed(1)}</span>
                  </div>
                  {course.reviews && (
                    <span className="text-white/60 underline decoration-white/30 underline-offset-4">
                      ({course.reviews} reviews)
                    </span>
                  )}
                </div>
              ) : null}

              {course.studentsEnrolled ? (
                <div className="flex items-center gap-1.5 text-white/70">
                  <Users size={16} className="text-violet-400" />
                  <span>{course.studentsEnrolled.toLocaleString()} students enrolled</span>
                </div>
              ) : null}
            </div>

            {/* Instructor snippet */}
            <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
              {course.avatar ? (
                <img
                  src={course.avatar}
                  alt={course.instructor}
                  className="size-10 rounded-full border border-white/20 object-cover"
                />
              ) : (
                <div className="grid size-10 place-items-center rounded-full bg-violet-600 text-sm font-bold text-white">
                  {(course.instructor || "I").charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-xs text-white/50">Created by</p>
                <a
                  href="#instructor"
                  className="text-sm font-bold text-white transition hover:text-violet-300 hover:underline"
                >
                  {course.instructor || "Instructor"}
                </a>
              </div>
              {course.instructorDetails?.specialty ? (
                <>
                  <span className="hidden text-white/30 sm:inline">•</span>
                  <p className="text-xs text-white/60">{course.instructorDetails.specialty}</p>
                </>
              ) : null}
            </div>

            {/* Metadata Footer: Updated Date, Language, Subtitles */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/60">
              {course.lastUpdated && (
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-violet-400" />
                  Last updated {course.lastUpdated}
                </span>
              )}
              {course.language && (
                <span className="flex items-center gap-1.5">
                  <Globe size={14} className="text-violet-400" />
                  {course.language}
                </span>
              )}
              {course.subtitles?.length ? (
                <span className="flex items-center gap-1.5">
                  <Subtitles size={14} className="text-violet-400" />
                  {course.subtitles.join(", ")}
                </span>
              ) : null}
            </div>

            {/* Action Bar (Share, Wishlist) */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                  isWishlisted
                    ? "border-violet-500 bg-violet-600/20 text-violet-300"
                    : "border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:bg-white/10"
                }`}
              >
                <Heart
                  size={15}
                  fill={isWishlisted ? "currentColor" : "none"}
                  className={isWishlisted ? "text-violet-400" : ""}
                />
                {isWishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white/80 transition hover:border-white/30 hover:bg-white/10"
              >
                {copied ? <Check size={15} className="text-emerald-400" /> : <Share2 size={15} />}
                {copied ? "Link Copied!" : "Share Course"}
              </button>
            </div>
          </div>

          {/* Right column: Tablet/Mobile Preview Card */}
          <div className="lg:hidden">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-2xl">
              <div
                className="group relative aspect-video w-full cursor-pointer overflow-hidden bg-slate-900"
                onClick={onOpenPreview}
              >
                <img
                  src={course.image}
                  alt={course.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105 group-hover:opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <div className="grid size-14 place-items-center rounded-full bg-violet-600 text-white shadow-xl transition group-hover:scale-110">
                    <Play size={24} fill="currentColor" className="ml-1" />
                  </div>
                  <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                    Preview this course
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-white">
                    {course.price === 0 ? "Free" : `$${course.price}`}
                  </span>
                  {!!course.originalPrice && (
                    <span className="text-sm text-white/40 line-through">
                      ${course.originalPrice}
                    </span>
                  )}
                  {!!course.originalPrice && (
                    <span className="rounded bg-violet-500/20 px-2 py-0.5 text-xs font-extrabold text-violet-300">
                      {Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)}% OFF
                    </span>
                  )}
                </div>
                <button
                  onClick={() => alert(`Enrolling in "${course.title}"`)}
                  className="btn-primary mt-4 w-full"
                >
                  Enroll Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
