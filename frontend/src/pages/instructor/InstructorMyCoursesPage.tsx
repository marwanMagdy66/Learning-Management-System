import { useState } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pencil,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { InstructorDashboardLayout } from "@/components/dashboard/InstructorDashboardLayout";
import { ConfirmDialog } from "@/components/instructor/ConfirmDialog";
import {
  formatCoursePrice,
  formatUpdated,
  statusClass,
  statusLabel,
} from "@/components/instructor/courseDisplay";
import { useInstructorCourses } from "@/hooks/useInstructorCourses";
import { getErrorMessage } from "@/services/apiClient";
import { coursesService } from "@/services/coursesService";
import { forgetCourse, rememberCourse } from "@/services/instructorCourseCache";
import type { BackendCourse } from "@/types";

export function InstructorMyCoursesPage() {
  const { courses, isLoading, error, retry } = useInstructorCourses();
  const [actionError, setActionError] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BackendCourse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handlePublish = async (course: BackendCourse) => {
    setActionError(null);
    setPublishingId(course.id);
    try {
      const updated = await coursesService.publishCourse(course.id);
      rememberCourse(updated);
      await retry();
    } catch (err: unknown) {
      setActionError(getErrorMessage(err, "Failed to publish course."));
    } finally {
      setPublishingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError(null);
    setDeleting(true);
    try {
      await coursesService.deleteCourse(deleteTarget.id);
      forgetCourse(deleteTarget.id);
      setDeleteTarget(null);
      await retry();
    } catch (err: unknown) {
      setActionError(getErrorMessage(err, "Failed to delete course."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <InstructorDashboardLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-950">My Courses</h1>
          <p className="mt-1 text-sm text-muted">
            Manage your courses, edit content, and publish updates.
          </p>
        </div>
        <Link
          to="/instructor/courses/new"
          className="btn-primary inline-flex shrink-0 items-center gap-2"
        >
          <PlusCircle size={16} />
          Create Course
        </Link>
      </div>

      {/* API limitation notice */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-xs text-amber-800">
          <strong>Backend Note:</strong> <code>GET /courses</code> only returns{" "}
          <strong>published</strong> courses. Draft courses created in this browser session are
          listed below, while older drafts from prior sessions cannot be fetched until published.
        </p>
      </div>

      {actionError && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
          <p className="flex-1 text-xs font-semibold text-rose-800">{actionError}</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center gap-3 py-12 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm">Loading your courses…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <p className="text-sm font-bold text-rose-800">Failed to load courses</p>
          <p className="mt-1 text-xs text-rose-600">{error}</p>
          <button onClick={retry} className="btn-secondary mt-4 text-xs">
            Retry
          </button>
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-14 text-center shadow-soft">
          <BookOpen size={36} className="mx-auto mb-3 text-slate-300" />
          <h2 className="text-base font-extrabold text-brand-950">No courses yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted">
            Create your first course, add sections and video lessons, and publish it for students.
          </p>
          <Link
            to="/instructor/courses/new"
            className="btn-primary mt-5 inline-flex items-center gap-2 text-xs"
          >
            <PlusCircle size={15} />
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => {
            const isPublished = course.status === "PUBLISHED";
            const isPublishing = publishingId === course.id;

            return (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:border-brand-300"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusClass(
                        course.status,
                      )}`}
                    >
                      {statusLabel(course.status)}
                    </span>
                    <span className="text-xs font-extrabold text-brand-950">
                      {formatCoursePrice(course.price)}
                    </span>
                  </div>

                  <h3 className="line-clamp-2 text-base font-extrabold text-brand-950">
                    {course.title}
                  </h3>

                  {course.description ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                      {course.description}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs italic text-slate-400">No description provided.</p>
                  )}
                </div>

                <div className="mt-5 border-t border-line pt-4">
                  <p className="mb-3 text-[11px] text-slate-400">
                    Last updated: {formatUpdated(course.updatedAt)}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/instructor/courses/${course.id}/edit`}
                      state={{ course }}
                      className="btn-secondary inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs"
                    >
                      <Pencil size={13} />
                      Edit
                    </Link>

                    {isPublished ? (
                      <Link
                        to={`/courses/${course.id}`}
                        className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs"
                        title="View public course page"
                      >
                        <ExternalLink size={13} />
                        View
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePublish(course)}
                        disabled={isPublishing}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {isPublishing ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={13} />
                        )}
                        Publish
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(course)}
                      className="grid size-9 place-items-center rounded-xl border border-line text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${course.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete course?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Course"
        tone="danger"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </InstructorDashboardLayout>
  );
}
