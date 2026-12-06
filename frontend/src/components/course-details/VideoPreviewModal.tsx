import { useEffect, useState } from "react";
import { Lock, Maximize2, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { CourseDetail, Lesson } from "@/data/courseDetails";

type VideoPreviewModalProps = {
  isOpen: boolean;
  onClose: () => void;
  course: CourseDetail;
  initialLessonId?: string;
};

export function VideoPreviewModal({
  isOpen,
  onClose,
  course,
  initialLessonId,
}: VideoPreviewModalProps) {
  // Extract all previewable lessons from curriculum
  const previewLessons = course.curriculum
    .flatMap((sec) => sec.lessons)
    .filter((lesson) => lesson.isPreview);

  const [activeLesson, setActiveLesson] = useState<Lesson>(
    previewLessons.find((l) => l.id === initialLessonId) || previewLessons[0] || {
      id: "intro",
      title: "Course Overview & Welcome Trailer",
      duration: "02:45",
      type: "video",
      isPreview: true,
    },
  );

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(25);

  useEffect(() => {
    if (initialLessonId) {
      const found = previewLessons.find((l) => l.id === initialLessonId);
      if (found) setActiveLesson(found);
    }
  }, [initialLessonId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 lg:p-10">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-brand-950/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-brand-950 text-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-violet-400">
                Course Preview
              </span>
              <h3 className="line-clamp-1 text-base font-extrabold text-white">
                {course.title}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="grid size-9 place-items-center rounded-xl bg-white/10 text-white/70 transition hover:bg-white/20 hover:text-white"
              aria-label="Close preview modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Player & Playlist Body */}
          <div className="grid flex-1 overflow-hidden lg:grid-cols-[1fr_320px]">
            {/* Video Player Display */}
            <div className="relative flex flex-col justify-between bg-black">
              {/* Video Screen Area */}
              <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                <img
                  src={course.image}
                  alt={activeLesson.title}
                  className="h-full w-full object-cover opacity-60"
                />

                {/* Ambient Glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/60" />

                {/* Center Big Play Button */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="group relative flex size-18 items-center justify-center rounded-full bg-violet-600 text-white shadow-2xl transition hover:scale-110 hover:bg-violet-500"
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                  >
                    <span className="absolute inset-0 animate-ping rounded-full bg-violet-500 opacity-25" />
                    {isPlaying ? (
                      <Pause size={28} className="transition group-hover:scale-95" />
                    ) : (
                      <Play size={28} className="ml-1 transition group-hover:scale-95" />
                    )}
                  </button>
                  <div className="mt-4 max-w-md">
                    <span className="inline-block rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold text-violet-300">
                      Sample Lecture
                    </span>
                    <h4 className="mt-2 text-base font-bold text-white sm:text-lg">
                      {activeLesson.title}
                    </h4>
                    <p className="mt-1 text-xs text-white/60">
                      Instructor: {course.instructor}
                    </p>
                  </div>
                </div>

                {/* Video Watermark */}
                <div className="absolute left-4 top-4 rounded-lg bg-black/60 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-white/70 backdrop-blur">
                  ASCEND LEARNING HD
                </div>
              </div>

              {/* Player Controls Bar */}
              <div className="border-t border-white/10 bg-brand-950 p-4">
                {/* Progress Bar */}
                <div
                  className="group relative h-1.5 w-full cursor-pointer rounded-full bg-white/20"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    setProgress(Math.round((clickX / rect.width) * 100));
                  }}
                >
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 size-3.5 rounded-full border-2 border-white bg-violet-600 opacity-0 group-hover:opacity-100"
                    style={{ left: `${progress}%` }}
                  />
                </div>

                {/* Buttons row */}
                <div className="mt-3 flex items-center justify-between text-xs text-white/70">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="text-white hover:text-violet-400"
                    >
                      {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                    </button>
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="text-white hover:text-violet-400"
                    >
                      {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                    <span className="text-[11px] font-mono">
                      01:14 / {activeLesson.duration}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] font-semibold">
                    <span className="rounded bg-white/10 px-2 py-0.5 text-white/80">1080p</span>
                    <button className="text-white/80 hover:text-white" aria-label="Fullscreen">
                      <Maximize2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Playlist Drawer */}
            <div className="flex flex-col border-t border-white/10 bg-brand-900/60 lg:border-l lg:border-t-0">
              <div className="border-b border-white/10 p-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Sample Videos ({previewLessons.length} available)
                </h4>
                <p className="mt-0.5 text-[11px] text-white/50">
                  Free preview lectures from this course
                </p>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto p-2">
                {previewLessons.map((lesson, idx) => {
                  const isCurrent = lesson.id === activeLesson.id;
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        setActiveLesson(lesson);
                        setIsPlaying(true);
                      }}
                      className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                        isCurrent
                          ? "bg-violet-600/30 text-white ring-1 ring-violet-500"
                          : "text-white/70 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <div className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-white/10 text-[11px] font-bold">
                        {isCurrent ? <Play size={12} fill="currentColor" /> : idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-bold leading-snug">
                          {lesson.title}
                        </p>
                        <span className="mt-1 block text-[10px] text-white/40">
                          {lesson.duration}
                        </span>
                      </div>
                    </button>
                  );
                })}

                {/* Locked hint */}
                <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center">
                  <div className="mx-auto grid size-7 place-items-center rounded-full bg-white/10 text-white/60">
                    <Lock size={13} />
                  </div>
                  <p className="mt-2 text-[11px] font-bold text-white/80">
                    Unlock all {course.lessons} lectures
                  </p>
                  <p className="mt-1 text-[10px] leading-4 text-white/40">
                    Enroll now to get full lifetime access and project files.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
