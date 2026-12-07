import { useState, useEffect, useCallback, useMemo } from "react";
import { enrollmentsService } from "@/services/enrollmentsService";
import type { BackendCourseContent, BackendCourseProgressItem } from "@/types";

export interface FlatLessonItem {
  id: string;
  title: string;
  position: number;
  sectionId: string;
  sectionTitle: string;
  sectionPosition: number;
  isCompleted: boolean;
  videoUrl: string | null;
}

export function useCoursePlayer(courseId: string) {
  const [courseContent, setCourseContent] =
    useState<BackendCourseContent | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(
    new Set(),
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCompleting, setIsCompleting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState<boolean>(false);

  // Load course content and existing progress
  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsForbidden(false);

    try {
      // 1. Fetch course content (guarded by backend enrollment check)
      const content = await enrollmentsService.getCourseContent(courseId);
      setCourseContent(content);

      // 2. Fetch student's progress to see completed lessons count / list
      const progressList = await enrollmentsService
        .getMyProgress()
        .catch(() => []);
      const courseProgress = progressList.find((p) => p.courseId === courseId);

      // Flatten lessons to find the first lesson
      const allLessons = content.sections.flatMap((s) => s.lessons);
      if (allLessons.length > 0) {
        // If we don't have an active lesson, select the first
        setActiveLessonId((prev) => prev || allLessons[0].id);
      }
    } catch (err: unknown) {
      if (
        err &&
        typeof err === "object" &&
        "status" in err &&
        (err as { status: number }).status === 404
      ) {
        // Either course not found or enrollment not found
        setIsForbidden(true);
        setError("You are not enrolled in this course or it does not exist.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to load course player");
      }
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId) {
      loadContent();
    }
  }, [courseId, loadContent]);

  // Flatten all lessons in order
  const flatLessons: FlatLessonItem[] = useMemo(() => {
    if (!courseContent) return [];
    return courseContent.sections
      .sort((a, b) => a.position - b.position)
      .flatMap((sec) =>
        sec.lessons
          .sort((a, b) => a.position - b.position)
          .map((lesson) => ({
            id: lesson.id,
            title: lesson.title,
            position: lesson.position,
            sectionId: sec.id,
            sectionTitle: sec.title,
            sectionPosition: sec.position,
            isCompleted: completedLessonIds.has(lesson.id),
            videoUrl: lesson.videoUrl,
          })),
      );
  }, [courseContent, completedLessonIds]);

  // Current active lesson object
  const currentLessonIndex = useMemo(() => {
    return flatLessons.findIndex((l) => l.id === activeLessonId);
  }, [flatLessons, activeLessonId]);

  const currentLesson = useMemo(() => {
    return flatLessons[currentLessonIndex] || null;
  }, [flatLessons, currentLessonIndex]);

  const previousLesson = useMemo(() => {
    return currentLessonIndex > 0 ? flatLessons[currentLessonIndex - 1] : null;
  }, [flatLessons, currentLessonIndex]);

  const nextLesson = useMemo(() => {
    return currentLessonIndex >= 0 &&
      currentLessonIndex < flatLessons.length - 1
      ? flatLessons[currentLessonIndex + 1]
      : null;
  }, [flatLessons, currentLessonIndex]);

  // Mark current lesson as complete via backend API
  const markCurrentLessonComplete = useCallback(async () => {
    if (!activeLessonId || isCompleting) return;
    setIsCompleting(true);
    try {
      await enrollmentsService.completeLesson(activeLessonId);
      setCompletedLessonIds((prev) => new Set([...prev, activeLessonId]));
    } catch (err) {
      console.error("Failed to mark lesson complete:", err);
    } finally {
      setIsCompleting(false);
    }
  }, [activeLessonId, isCompleting]);

  const totalLessons = flatLessons.length;
  const completedCount = completedLessonIds.size;
  const progressPercentage =
    totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  return {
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
    retry: loadContent,
  };
}
