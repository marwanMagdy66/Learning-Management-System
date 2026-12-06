import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileText,
  Lock,
  Menu,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { useCoursePlayer } from "@/hooks/useCoursePlayer";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { Brand } from "@/components/Brand";

export function CoursePlayerPage() {
  const { id: courseId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    courseContent,
    flatLessons,
    currentLesson,
    previousLesson,
    nextLesson,
    activeLessonId,
    setActiveLessonId,
    completedLessonIds,
    markCurrentLessonComplete,
    isCompleting,
    totalLessons,
    completedCount,
    progressPercentage,
    isLoading,
    isForbidden,
    error,
    retry,
  } = useCoursePlayer(courseId || "");

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileCurriculumOpen, setMobileCurriculumOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  // If user is not enrolled or access forbidden by backend
  if (isForbidden) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas p-6 text-center">
        <div className="grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-600 sm:size-20">
          <ShieldAlert size={36} />
        </div>
        <h1 className="mt-6 text-2xl font-extrabold text-brand-950 sm:text-3xl">
          Enrollment Required
        </h1>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
          You are not currently enrolled in this course, or this course requires verified purchase
          to view its lessons.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary">
            <ArrowLeft size={16} /> Go Back
          </button>
          <Link to={`/courses/${courseId}`} className="btn-primary">
            View Course Details
          </Link>
          <Link to="/courses" className="btn-secondary">
            Explore Courses
          </Link>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex flex-col items-center gap-4">
          <div className="size-10 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />
          <p className="text-sm font-semibold text-slate-500">Loading learning environment...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !courseContent) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas p-6 text-center">
        <h2 className="text-xl font-extrabold text-brand-950">Unable to load course content</h2>
        <p className="mt-2 text-xs text-slate-500">{error || "Course not found"}</p>
        <div className="mt-6 flex gap-3">
          <button onClick={retry} className="btn-primary inline-flex items-center gap-2">
            <RotateCcw size={15} /> Retry
          </button>
          <Link to="/student/dashboard" className="btn-secondary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-canvas">
      {/* Top Navbar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/student/my-courses"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-brand-950"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">My Courses</span>
          </Link>
          <div className="h-4 w-px bg-line" />
          <h1 className="max-w-xs truncate text-xs font-extrabold text-brand-950 sm:max-w-md sm:text-sm">
            {courseContent.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Progress overview badge */}
          <div className="hidden items-center gap-2 rounded-xl border border-line bg-slate-50 px-3 py-1.5 text-xs font-bold sm:flex">
            <span className="text-slate-500">Progress:</span>
            <span className="text-violet-700">{progressPercentage}%</span>
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-violet-600 transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => setMobileCurriculumOpen(!mobileCurriculumOpen)}
            className="grid size-9 place-items-center rounded-xl border border-line text-brand-900 lg:hidden"
            aria-label="Toggle curriculum"
          >
            {mobileCurriculumOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Main Learning Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left / Center: Video and Lesson Viewer */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl space-y-6">
            {/* Video Player */}
            <VideoPlayer
              videoUrl={null} // Video URLs delivered from protected backend
              lessonTitle={currentLesson?.title || "Lesson"}
              onEnded={markCurrentLessonComplete}
            />

            {/* Lesson Navigation & Completion Action Bar */}
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-violet-600">
                  {currentLesson?.sectionTitle || "Module"}
                </span>
                <h2 className="mt-0.5 truncate text-lg font-extrabold text-brand-950 sm:text-xl">
                  {currentLesson?.title || "Select a lesson"}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Previous Lesson */}
                <button
                  onClick={() => previousLesson && setActiveLessonId(previousLesson.id)}
                  disabled={!previousLesson}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={14} />
                  <span>Previous</span>
                </button>

                {/* Mark as Completed */}
                <button
                  onClick={markCurrentLessonComplete}
                  disabled={isCompleting || (currentLesson ? completedLessonIds.has(currentLesson.id) : false)}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition shadow-sm ${
                    currentLesson && completedLessonIds.has(currentLesson.id)
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default"
                      : "bg-violet-600 text-white hover:bg-violet-700"
                  }`}
                >
                  <Check size={14} strokeWidth={3} />
                  <span>
                    {currentLesson && completedLessonIds.has(currentLesson.id)
                      ? "Completed"
                      : isCompleting
                      ? "Marking..."
                      : "Mark as Complete"}
                  </span>
                </button>

                {/* Next Lesson */}
                <button
                  onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                  disabled={!nextLesson}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* Course Overview & Resources Section */}
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft space-y-4">
              <h3 className="text-sm font-extrabold text-brand-950">About this Course</h3>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {courseContent.description || "No course description provided."}
              </p>

              <div className="border-t border-line/70 pt-4">
                <h4 className="text-xs font-extrabold text-brand-950">Lesson Resources</h4>
                <div className="mt-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-center">
                  <p className="text-xs text-slate-500">
                    No downloadable assets or attachments are uploaded for this lesson.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Right Sidebar: Course Curriculum (Desktop) */}
        <aside
          className={`shrink-0 border-l border-line bg-white transition-all duration-300 lg:block ${
            sidebarOpen ? "w-80 xl:w-96" : "w-0 overflow-hidden border-l-0"
          } hidden`}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-line p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-950">
                Course Curriculum
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">
                {completedCount}/{totalLessons} completed
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-line/60">
              {courseContent.sections
                .sort((a, b) => a.position - b.position)
                .map((sec, sIdx) => {
                  const isSecOpen = openSections[sec.id] !== false; // default open
                  return (
                    <div key={sec.id} className="bg-white">
                      <button
                        onClick={() => toggleSection(sec.id)}
                        className="flex w-full items-center justify-between gap-3 bg-slate-50/70 p-3.5 text-left transition hover:bg-slate-100/60"
                      >
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase text-slate-400">
                            Section {sIdx + 1}
                          </p>
                          <p className="truncate text-xs font-extrabold text-brand-950">
                            {sec.title}
                          </p>
                        </div>
                        {isSecOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>

                      {isSecOpen && (
                        <div className="divide-y divide-line/40">
                          {sec.lessons
                            .sort((a, b) => a.position - b.position)
                            .map((lesson) => {
                              const isActive = lesson.id === activeLessonId;
                              const isCompleted = completedLessonIds.has(lesson.id);
                              return (
                                <button
                                  key={lesson.id}
                                  onClick={() => setActiveLessonId(lesson.id)}
                                  className={`flex w-full items-center justify-between gap-3 p-3 text-left transition ${
                                    isActive
                                      ? "bg-violet-50 text-violet-950"
                                      : "hover:bg-slate-50/80 text-slate-700"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                      className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] ${
                                        isCompleted
                                          ? "bg-emerald-100 text-emerald-700"
                                          : isActive
                                          ? "bg-violet-600 text-white"
                                          : "border border-slate-300 text-slate-400"
                                      }`}
                                    >
                                      {isCompleted ? <Check size={11} strokeWidth={3} /> : <Play size={9} fill="currentColor" />}
                                    </span>
                                    <span className="truncate text-xs font-semibold">
                                      {lesson.title}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Curriculum Drawer */}
      {mobileCurriculumOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden">
          <div className="flex h-14 items-center justify-between border-b border-line px-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-950">
              Curriculum ({completedCount}/{totalLessons})
            </h3>
            <button
              onClick={() => setMobileCurriculumOpen(false)}
              className="grid size-9 place-items-center rounded-lg hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-line/60">
            {courseContent.sections
              .sort((a, b) => a.position - b.position)
              .map((sec, sIdx) => (
                <div key={sec.id}>
                  <div className="bg-slate-50 p-3">
                    <p className="text-[10px] font-bold text-slate-400">Section {sIdx + 1}</p>
                    <p className="text-xs font-extrabold text-brand-950">{sec.title}</p>
                  </div>
                  <div className="divide-y divide-line/40">
                    {sec.lessons
                      .sort((a, b) => a.position - b.position)
                      .map((lesson) => {
                        const isActive = lesson.id === activeLessonId;
                        const isCompleted = completedLessonIds.has(lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => {
                              setActiveLessonId(lesson.id);
                              setMobileCurriculumOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-3 p-3.5 text-left ${
                              isActive ? "bg-violet-50 text-violet-950" : ""
                            }`}
                          >
                            <span className="text-xs font-semibold">{lesson.title}</span>
                            {isCompleted && (
                              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
