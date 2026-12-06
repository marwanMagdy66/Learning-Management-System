import { useState } from "react";
import { Check, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import type { CourseReview } from "@/data/courseDetails";

type CourseReviewsSectionProps = {
  averageRating: number;
  totalReviews: string;
  ratingDistribution: { stars: number; percentage: number; count: number }[];
  reviews: CourseReview[];
};

export function CourseReviewsSection({
  averageRating,
  totalReviews,
  ratingDistribution,
  reviews,
}: CourseReviewsSectionProps) {
  const [helpfulMap, setHelpfulMap] = useState<Record<string, number>>({});
  const [userVoted, setUserVoted] = useState<Record<string, "up" | "down">>({});
  const [selectedFilter, setSelectedFilter] = useState<number | "all">("all");

  const handleVote = (reviewId: string, type: "up" | "down", currentCount: number) => {
    if (userVoted[reviewId]) return; // already voted
    setUserVoted((prev) => ({ ...prev, [reviewId]: type }));
    if (type === "up") {
      setHelpfulMap((prev) => ({
        ...prev,
        [reviewId]: (prev[reviewId] ?? currentCount) + 1,
      }));
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (selectedFilter === "all") return true;
    return r.rating === selectedFilter;
  });

  return (
    <section id="reviews" className="scroll-mt-28 space-y-8">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-brand-950 sm:text-2xl">
          Student feedback & reviews
        </h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Real ratings and feedback from verified students enrolled in this course
        </p>
      </div>

      {/* Aggregate Score Card */}
      <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_4px_24px_rgba(20,20,54,.03)]">
        <div className="grid gap-8 md:grid-cols-[220px_1fr] md:items-center">
          {/* Big Rating Badge */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-violet-50/70 p-6 text-center border border-violet-100">
            <span className="text-5xl font-extrabold tracking-tight text-brand-950 sm:text-6xl">
              {averageRating.toFixed(1)}
            </span>
            <div className="mt-3 flex items-center gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  fill={i < Math.floor(averageRating) ? "#F6B94B" : "none"}
                  className={i < Math.floor(averageRating) ? "text-amber-400" : "text-slate-300"}
                />
              ))}
            </div>
            <p className="mt-2 text-xs font-bold text-slate-500">
              Course Rating • {totalReviews} reviews
            </p>
          </div>

          {/* Distribution Bars */}
          <div className="space-y-2.5">
            {ratingDistribution.map((tier) => (
              <button
                key={tier.stars}
                onClick={() =>
                  setSelectedFilter(selectedFilter === tier.stars ? "all" : tier.stars)
                }
                className={`flex w-full items-center gap-3 rounded-lg px-2 py-1 text-left transition hover:bg-slate-50 ${
                  selectedFilter === tier.stars ? "bg-violet-50/70 ring-1 ring-violet-300" : ""
                }`}
              >
                {/* Stars label */}
                <div className="flex w-20 items-center gap-1 text-xs font-bold text-slate-700">
                  <span>{tier.stars} stars</span>
                </div>

                {/* Bar */}
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${tier.percentage}%` }}
                  />
                </div>

                {/* Percentage */}
                <span className="w-12 text-right text-xs font-bold text-slate-500">
                  {tier.percentage}%
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews Filter Pill row */}
      {selectedFilter !== "all" && (
        <div className="flex items-center justify-between text-xs font-bold text-slate-600">
          <span>Filtering by {selectedFilter}-star reviews</span>
          <button
            onClick={() => setSelectedFilter("all")}
            className="text-violet-600 hover:underline"
          >
            Show all reviews
          </button>
        </div>
      )}

      {/* Individual Review Cards */}
      <div className="space-y-4">
        {filteredReviews.map((rev) => {
          const helpfulCount = helpfulMap[rev.id] ?? rev.helpfulCount;
          const userVote = userVoted[rev.id];

          return (
            <div
              key={rev.id}
              className="rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-[0_2px_16px_rgba(20,20,54,.02)]"
            >
              <div className="flex items-start justify-between gap-4">
                {/* Author Info */}
                <div className="flex items-center gap-3">
                  <img
                    src={rev.avatar}
                    alt={rev.author}
                    className="size-11 rounded-full object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-extrabold text-brand-950">{rev.author}</h4>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <Check size={10} strokeWidth={3} /> Verified Student
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-400">{rev.role}</p>
                  </div>
                </div>

                {/* Review Date */}
                <span className="text-[11px] font-medium text-slate-400">{rev.date}</span>
              </div>

              {/* Star rating for review */}
              <div className="mt-3 flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={i < rev.rating ? "#F6B94B" : "none"}
                    className={i < rev.rating ? "text-amber-400" : "text-slate-300"}
                  />
                ))}
              </div>

              {/* Comment text */}
              <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm sm:leading-6">
                {rev.comment}
              </p>

              {/* Helpful vote interaction */}
              <div className="mt-4 flex items-center gap-3 border-t border-line/60 pt-3 text-xs text-slate-500">
                <span className="text-[11px] font-semibold">Was this review helpful?</span>
                <button
                  type="button"
                  onClick={() => handleVote(rev.id, "up", rev.helpfulCount ?? 0)}
                  disabled={!!userVote}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition ${
                    userVote === "up"
                      ? "bg-violet-100 text-violet-700"
                      : "hover:bg-slate-100 hover:text-slate-800"
                  }`}
                >
                  <ThumbsUp size={12} /> Yes ({helpfulCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleVote(rev.id, "down", rev.helpfulCount ?? 0)}
                  disabled={!!userVote}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition ${
                    userVote === "down"
                      ? "bg-slate-200 text-slate-800"
                      : "hover:bg-slate-100 hover:text-slate-800"
                  }`}
                >
                  <ThumbsDown size={12} /> No
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
