import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import type { CourseDetail } from "@/data/courseDetails";

type MobileBottomBarProps = {
  course: CourseDetail;
  onOpenPreview: () => void;
  isEnrolled?: boolean;
  hasPendingOrder?: boolean;
  purchasing?: boolean;
  onBuyCourse?: () => void;
};

export function MobileBottomBar({
  course,
  onOpenPreview,
  isEnrolled = false,
  hasPendingOrder = false,
  purchasing = false,
  onBuyCourse,
}: MobileBottomBarProps) {
  const currencyPrefix = course.currency === "EGP" ? "EGP " : "$";

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3.5 shadow-2xl backdrop-blur-md lg:hidden">
      <div className="container-page flex items-center justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-brand-950">
              {course.price === 0 ? "Free" : `${currencyPrefix}${course.price.toFixed(2)}`}
            </span>
          </div>
          <button
            onClick={onOpenPreview}
            className="text-[11px] font-bold text-violet-600 underline"
          >
            Course overview
          </button>
        </div>

        {isEnrolled ? (
          <Link to={`/learn/${course.id}`} className="btn-primary min-h-11 px-6 text-sm">
            Continue Learning
          </Link>
        ) : (
          <button
            type="button"
            onClick={onBuyCourse}
            disabled={purchasing || course.price === 0}
            className="btn-primary inline-flex min-h-11 items-center gap-2 px-6 text-sm disabled:opacity-60"
          >
            {purchasing && <Loader2 size={14} className="animate-spin" />}
            {purchasing
              ? "Redirecting…"
              : hasPendingOrder
                ? "Resume Payment"
                : "Buy Course"}
          </button>
        )}
      </div>
    </div>
  );
}
