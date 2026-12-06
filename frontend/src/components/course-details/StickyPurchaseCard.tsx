import { useState } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  Check,
  FileText,
  Heart,
  Infinity as InfinityIcon,
  Loader2,
  Play,
  Share2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import type { CourseDetail } from "@/data/courseDetails";

const DEFAULT_COURSE_IMAGE =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85";

type StickyPurchaseCardProps = {
  course: CourseDetail;
  onOpenPreview: () => void;
  isEnrolled?: boolean;
  hasPendingOrder?: boolean;
  purchasing?: boolean;
  purchaseError?: string | null;
  onBuyCourse?: () => void;
};

export function StickyPurchaseCard({
  course,
  onOpenPreview,
  isEnrolled = false,
  hasPendingOrder = false,
  purchasing = false,
  purchaseError = null,
  onBuyCourse,
}: StickyPurchaseCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [copied, setCopied] = useState(false);

  const currencyPrefix = course.currency === "EGP" ? "EGP " : "$";

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const perks = [
    course.lessons > 0 ? { icon: FileText, text: `${course.lessons} video lessons` } : null,
    { icon: InfinityIcon, text: "Full lifetime access once enrolled" },
    { icon: Smartphone, text: "Access on mobile, tablet & desktop" },
  ].filter(Boolean) as { icon: typeof FileText; text: string }[];

  return (
    <aside className="sticky top-24 z-30 hidden rounded-2xl border border-line bg-white shadow-soft lg:block">
      {/* Video Preview Header */}
      <div
        className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-t-2xl bg-slate-900"
        onClick={onOpenPreview}
        title="Click to preview course"
      >
        <img
          src={course.image || DEFAULT_COURSE_IMAGE}
          alt={course.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105 group-hover:opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <div className="grid size-16 place-items-center rounded-full bg-violet-600 text-white shadow-2xl transition duration-300 group-hover:scale-110 group-hover:bg-violet-500">
            <Play size={28} fill="currentColor" className="ml-1" />
          </div>
          <span className="rounded-full bg-black/60 px-3.5 py-1 text-xs font-bold text-white shadow-sm backdrop-blur">
            Course Overview
          </span>
        </div>
      </div>

      <div className="p-6">
        {/* Pricing block */}
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-extrabold text-brand-950">
            {course.price === 0 ? "Free" : `${currencyPrefix}${course.price.toFixed(2)}`}
          </span>
        </div>

        {purchaseError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{purchaseError}</span>
          </div>
        )}

        {/* Primary CTA Buttons */}
        <div className="mt-6 space-y-2.5">
          {isEnrolled ? (
            <Link
              to={`/learn/${course.id}`}
              className="btn-primary flex w-full items-center justify-center gap-2 text-sm font-bold shadow-md hover:shadow-lg"
            >
              <Play size={15} />
              Continue Learning
            </Link>
          ) : course.price === 0 ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
              Free-course self-enrollment is not yet available in the backend checkout flow.
            </p>
          ) : (
            <button
              type="button"
              onClick={onBuyCourse}
              disabled={purchasing}
              className="btn-primary flex w-full items-center justify-center gap-2 text-sm font-bold shadow-md hover:shadow-lg disabled:opacity-60"
            >
              {purchasing && <Loader2 size={15} className="animate-spin" />}
              {purchasing
                ? "Redirecting to Checkout…"
                : hasPendingOrder
                  ? "Resume Pending Payment"
                  : "Buy Course Now"}
            </button>
          )}

          {hasPendingOrder && !isEnrolled && (
            <Link
              to="/student/orders"
              className="btn-secondary flex w-full items-center justify-center text-xs font-bold"
            >
              View Pending Order Status
            </Link>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-slate-500">
          <ShieldCheck size={16} className="text-emerald-600" />
          <span>Secure Checkout via Paymob</span>
        </div>

        <div className="mt-6 border-t border-line pt-6">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-950">
            This course includes:
          </h4>
          <ul className="mt-3.5 space-y-3">
            {perks.map((perk, idx) => (
              <li key={idx} className="flex items-center gap-3 text-xs text-slate-600">
                <perk.icon size={15} className="shrink-0 text-violet-600" />
                <span>{perk.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-line pt-5 text-xs">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 font-bold text-slate-600 transition hover:text-violet-600"
          >
            {copied ? <Check size={15} className="text-emerald-600" /> : <Share2 size={15} />}
            {copied ? "Link Copied!" : "Share"}
          </button>

          <button
            type="button"
            onClick={() => setIsWishlisted(!isWishlisted)}
            className="inline-flex items-center gap-1.5 font-bold text-slate-600 transition hover:text-violet-600"
          >
            <Heart
              size={15}
              fill={isWishlisted ? "#6944f5" : "none"}
              className={isWishlisted ? "text-violet-600" : ""}
            />
            {isWishlisted ? "In Wishlist" : "Wishlist"}
          </button>
        </div>
      </div>
    </aside>
  );
}
