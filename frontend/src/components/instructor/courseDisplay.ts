import type { CourseStatus } from "@/types";

export function formatCoursePrice(price: string | number) {
  const value = Number(price);
  if (!Number.isFinite(value)) return "—";
  return `EGP ${value.toFixed(2)}`;
}

export function formatUpdated(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function statusLabel(status: CourseStatus | string) {
  if (status === "PUBLISHED") return "Published";
  if (status === "ARCHIVED") return "Archived";
  if (status === "DRAFT") return "Draft";
  return status;
}

export function statusClass(status: CourseStatus | string) {
  if (status === "PUBLISHED") return "bg-emerald-50 text-emerald-700";
  if (status === "ARCHIVED") return "bg-slate-100 text-slate-500";
  return "bg-amber-50 text-amber-700";
}
