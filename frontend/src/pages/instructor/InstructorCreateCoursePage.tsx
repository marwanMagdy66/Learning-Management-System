import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { InstructorDashboardLayout } from "@/components/dashboard/InstructorDashboardLayout";
import {
  CourseForm,
  emptyCourseForm,
  toCoursePayload,
  validateCourseForm,
  type CourseFormValues,
} from "@/components/instructor/CourseForm";
import { getErrorMessage } from "@/services/apiClient";
import { coursesService } from "@/services/coursesService";
import { rememberCourse } from "@/services/instructorCourseCache";

export function InstructorCreateCoursePage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<CourseFormValues>(emptyCourseForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationError = validateCourseForm(values);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload = toCoursePayload(values, "create");
      const created = await coursesService.createCourse(payload);
      rememberCourse(created);
      navigate(`/instructor/courses/${created.id}/edit`, {
        replace: true,
        state: { course: created, justCreated: true },
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to create course."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <InstructorDashboardLayout>
      <div className="mx-auto max-w-2xl">
        <Link
          to="/instructor/courses"
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-brand-950"
        >
          <ArrowLeft size={14} />
          Back to My Courses
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-brand-950">Create New Course</h1>
          <p className="mt-1 text-sm text-muted">
            Courses start as a Draft. After creating the course, you can add sections, upload video
            lessons, and publish it.
          </p>
        </div>

        <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
              <p className="text-xs font-semibold text-rose-800">{error}</p>
            </div>
          )}

          <CourseForm
            values={values}
            onChange={setValues}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="Create Draft Course"
            idPrefix="create-course"
          />
        </div>
      </div>
    </InstructorDashboardLayout>
  );
}
