import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { InstructorDashboardLayout } from "@/components/dashboard/InstructorDashboardLayout";
import { ConfirmDialog } from "@/components/instructor/ConfirmDialog";
import {
  CourseForm,
  courseToFormValues,
  emptyCourseForm,
  toCoursePayload,
  validateCourseForm,
  type CourseFormValues,
} from "@/components/instructor/CourseForm";
import { CurriculumManager } from "@/components/instructor/CurriculumManager";
import { statusClass, statusLabel } from "@/components/instructor/courseDisplay";
import { useAuth } from "@/context/AuthContext";
import { ApiError, getErrorMessage } from "@/services/apiClient";
import { coursesService } from "@/services/coursesService";
import {
  forgetCourse,
  readRememberedCourse,
  rememberCourse,
} from "@/services/instructorCourseCache";
import type { BackendCourse } from "@/types";

interface LocationState {
  course?: BackendCourse;
  justCreated?: boolean;
}

export function InstructorEditCoursePage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const navState = (location.state as LocationState | null) ?? null;

  const [course, setCourse] = useState<BackendCourse | null>(null);
  const [initialFormValues, setInitialFormValues] = useState<CourseFormValues>(emptyCourseForm);
  const [formValues, setFormValues] = useState<CourseFormValues>(emptyCourseForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(
    navState?.justCreated
      ? "Draft course created! Now add sections and video lessons below, then publish."
      : null,
  );

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const applyCourse = useCallback(
    (loaded: BackendCourse) => {
      if (user && user.role !== "ADMIN" && loaded.instructorId !== user.id) {
        setForbidden(true);
        setCourse(null);
        return;
      }
      setForbidden(false);
      setCourse(loaded);
      const mapped = courseToFormValues(loaded);
      setInitialFormValues(mapped);
      setFormValues(mapped);
      rememberCourse(loaded);
    },
    [user],
  );

  const loadCourse = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setLoadError(null);
    setForbidden(false);

    if (navState?.course && navState.course.id === id) {
      applyCourse(navState.course);
      setLoading(false);
      return;
    }

    const remembered = readRememberedCourse(id);
    try {
      const remote = await coursesService.getCourseById(id);
      applyCourse(remote);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 403) {
        setForbidden(true);
      } else if (remembered) {
        // Draft courses return 404 from public GET /courses/:id, so fall back to session record.
        applyCourse(remembered);
      } else {
        setLoadError(
          getErrorMessage(
            err,
            "Course not found. Note: unpublished draft courses from previous sessions cannot be loaded via the public API.",
          ),
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id, navState, applyCourse]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const handleSaveDetails = async (event: FormEvent) => {
    event.preventDefault();
    if (!course) return;

    const validationError = validateCourseForm(formValues);
    if (validationError) {
      setSaveError(validationError);
      setSaveSuccess(null);
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);
    try {
      const updated = await coursesService.updateCourse(
        course.id,
        toCoursePayload(formValues, "update", initialFormValues),
      );
      applyCourse(updated);
      setSaveSuccess("Course details saved.");
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 403) {
        setForbidden(true);
      } else {
        setSaveError(getErrorMessage(err, "Failed to save course details."));
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!course) return;
    setPublishing(true);
    setPublishError(null);
    setSaveSuccess(null);
    try {
      const updated = await coursesService.publishCourse(course.id);
      applyCourse(updated);
      setSaveSuccess("Course published! It is now visible in the public catalog.");
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 403) {
        setForbidden(true);
      } else {
        setPublishError(getErrorMessage(err, "Failed to publish course."));
      }
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!course) return;
    setDeleting(true);
    try {
      await coursesService.deleteCourse(course.id);
      forgetCourse(course.id);
      navigate("/instructor/courses", { replace: true });
    } catch (err: unknown) {
      setSaveError(getErrorMessage(err, "Failed to delete course."));
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <InstructorDashboardLayout>
      <div className="mx-auto max-w-4xl">
        <Link
          to="/instructor/courses"
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-brand-950"
        >
          <ArrowLeft size={14} />
          Back to My Courses
        </Link>

        {loading ? (
          <div className="flex items-center gap-3 py-14 text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm">Loading course editor…</span>
          </div>
        ) : forbidden ? (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
            <ShieldAlert size={36} className="mx-auto mb-3 text-rose-500" />
            <h1 className="text-lg font-extrabold text-rose-900">Unauthorized</h1>
            <p className="mt-1 text-xs text-rose-700">
              You do not have permission to edit this course. Instructors can only manage their own
              courses.
            </p>
            <Link to="/instructor/courses" className="btn-secondary mt-5 inline-flex text-xs">
              Return to My Courses
            </Link>
          </div>
        ) : loadError || !course ? (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8">
            <h1 className="text-base font-extrabold text-rose-900">Unable to load course</h1>
            <p className="mt-1 text-xs text-rose-700">{loadError ?? "Course not found."}</p>
            <div className="mt-4 flex gap-2">
              <button onClick={loadCourse} className="btn-secondary text-xs">
                Retry
              </button>
              <Link to="/instructor/courses" className="btn-secondary text-xs">
                My Courses
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusClass(
                      course.status,
                    )}`}
                  >
                    {statusLabel(course.status)}
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold text-brand-950">{course.title}</h1>
              </div>

              {course.status === "PUBLISHED" && (
                <Link
                  to={`/courses/${course.id}`}
                  className="btn-secondary inline-flex shrink-0 items-center gap-2 text-xs"
                >
                  <ExternalLink size={14} />
                  View Public Page
                </Link>
              )}
            </div>

            {saveSuccess && (
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                <p className="text-xs font-semibold text-emerald-800">{saveSuccess}</p>
              </div>
            )}

            {/* Section 1: Course Details */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
              <h2 className="mb-1 text-lg font-extrabold text-brand-950">Course Details</h2>
              <p className="mb-5 text-xs text-muted">
                Update your course title, description, and price.
              </p>

              {saveError && (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
                  <p className="text-xs font-semibold text-rose-800">{saveError}</p>
                </div>
              )}

              <CourseForm
                values={formValues}
                onChange={setFormValues}
                onSubmit={handleSaveDetails}
                submitting={saving}
                submitLabel="Save Changes"
                idPrefix="edit-course"
              />
            </section>

            {/* Section 2: Curriculum */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
              <div className="mb-5">
                <h2 className="text-lg font-extrabold text-brand-950">Curriculum</h2>
                <p className="mt-1 text-xs text-muted">
                  Organize sections and upload video lessons (uploaded securely through the backend).
                </p>
              </div>

              <CurriculumManager courseId={course.id} />
            </section>

            {/* Section 3: Publishing & Danger Zone */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
              <h2 className="text-lg font-extrabold text-brand-950">Publishing</h2>
              <p className="mt-1 text-xs text-muted">
                To publish a course, it must contain at least one section, and every section must
                contain at least one lesson.
              </p>

              {publishError && (
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
                  <p className="text-xs font-semibold text-rose-800">{publishError}</p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={publishing || course.status === "PUBLISHED"}
                  title={
                    course.status === "PUBLISHED"
                      ? "This course is already published"
                      : "Publish this course"
                  }
                  className="btn-primary inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {publishing ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={15} />
                  )}
                  {course.status === "PUBLISHED" ? "Already Published" : "Publish Course"}
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-rose-200 px-4 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                  Delete Course
                </button>
              </div>
            </section>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete course?"
        description={
          course
            ? `Are you sure you want to permanently delete "${course.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Course"
        tone="danger"
        busy={deleting}
        onConfirm={handleDeleteCourse}
        onCancel={() => !deleting && setDeleteOpen(false)}
      />
    </InstructorDashboardLayout>
  );
}
