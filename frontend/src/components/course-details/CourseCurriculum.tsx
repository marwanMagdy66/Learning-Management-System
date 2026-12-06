import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  Lock,
  Play,
  PlayCircle,
} from "lucide-react";
import type { CurriculumSection } from "@/data/courseDetails";

type CourseCurriculumProps = {
  curriculum: CurriculumSection[];
  totalLessons?: number;
  totalDuration?: string;
  onPreviewLesson: (lessonId: string) => void;
};

export function CourseCurriculum({
  curriculum,
  totalLessons,
  totalDuration,
  onPreviewLesson,
}: CourseCurriculumProps) {
  // Compute lessons count if not explicitly passed
  const calculatedLessons =
    totalLessons ?? curriculum.reduce((acc, sec) => acc + sec.lessons.length, 0);

  // Start with the first section open by default
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    [curriculum[0]?.id || ""]: true,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const expandAll = () => {
    const allOpen: Record<string, boolean> = {};
    curriculum.forEach((sec) => {
      allOpen[sec.id] = true;
    });
    setOpenSections(allOpen);
  };

  const collapseAll = () => {
    setOpenSections({});
  };

  const isAllExpanded = curriculum.every((sec) => openSections[sec.id]);

  const getLessonIcon = (type?: string) => {
    switch (type) {
      case "reading":
        return <FileText size={15} className="text-slate-400" />;
      case "quiz":
        return <HelpCircle size={15} className="text-amber-500" />;
      default:
        return <PlayCircle size={15} className="text-violet-600" />;
    }
  };

  return (
    <section id="curriculum" className="scroll-mt-28 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-brand-950 sm:text-2xl">
            Course curriculum
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {curriculum.length} sections • {calculatedLessons} lectures
            {totalDuration ? ` • ${totalDuration} total length` : ""}
          </p>
        </div>

        <button
          onClick={isAllExpanded ? collapseAll : expandAll}
          className="text-xs font-bold text-violet-600 hover:underline"
        >
          {isAllExpanded ? "Collapse all sections" : "Expand all sections"}
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_4px_24px_rgba(20,20,54,.03)]">
        {curriculum.map((section, sIdx) => {
          const isOpen = !!openSections[section.id];
          return (
            <div key={section.id} className="border-b border-line last:border-b-0">
              {/* Section Accordion Header */}
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className="flex w-full items-center justify-between gap-4 bg-slate-50/60 p-4 text-left transition hover:bg-slate-100/60 sm:p-5"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-6 place-items-center rounded-md bg-white border border-line text-xs font-extrabold text-brand-900">
                    {sIdx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-brand-950 sm:text-base">
                      {section.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                      {section.lessons.length} lectures{section.duration ? ` • ${section.duration}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-400">
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </button>

              {/* Lesson Items inside section */}
              {isOpen && (
                <div className="divide-y divide-line/60 bg-white">
                  {section.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between gap-3 p-3.5 pl-6 transition hover:bg-slate-50/50 sm:p-4 sm:pl-8"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="shrink-0">{getLessonIcon(lesson.type)}</span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                            {lesson.title}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 text-xs">
                        {lesson.isPreview ? (
                          <button
                            type="button"
                            onClick={() => onPreviewLesson(lesson.id)}
                            className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-1 text-[11px] font-bold text-violet-700 transition hover:bg-violet-100"
                          >
                            <Play size={10} fill="currentColor" /> Preview
                          </button>
                        ) : (
                          <span className="text-slate-300" title="Locked until enrolled">
                            <Lock size={14} />
                          </span>
                        )}
                        {lesson.duration && (
                          <span className="font-mono text-[11px] font-medium text-slate-400">
                            {lesson.duration}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
