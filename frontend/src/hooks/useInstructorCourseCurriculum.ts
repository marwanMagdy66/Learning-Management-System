import { useState, useEffect, useCallback } from "react";
import { coursesService } from "@/services/coursesService";
import { getErrorMessage } from "@/services/apiClient";
import {
  readRememberedCurriculum,
  rememberCurriculum,
} from "@/services/instructorCourseCache";
import type { BackendSection } from "@/types";
import type { CreateSectionPayload, CreateLessonPayload } from "@/services/coursesService";

export type CurriculumSource = "server" | "session";

function isUnpublishedCurriculumError(err: unknown) {
  const message = getErrorMessage(err, "").toLowerCase();
  return (
    message.includes("published course not found") ||
    message.includes("not found in this published course")
  );
}

export function useInstructorCourseCurriculum(courseId: string) {
  const [sections, setSections] = useState<BackendSection[]>([]);
  const [source, setSource] = useState<CurriculumSource>("session");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const store = useCallback(
    (next: BackendSection[]) => {
      const sorted = [...next].sort((a, b) => a.position - b.position);
      setSections(sorted);
      rememberCurriculum(courseId, sorted);
      return sorted;
    },
    [courseId],
  );

  const fetchSections = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await coursesService.getCourseSections(courseId);
      const withLessons = await Promise.all(
        data.map(async (section) => {
          const lessons = await coursesService.getLessonsBySection(courseId, section.id);
          return { ...section, lessons };
        }),
      );
      store(withLessons);
      setSource("server");
    } catch (err: unknown) {
      if (isUnpublishedCurriculumError(err)) {
        store(readRememberedCurriculum(courseId));
        setSource("session");
        setError(null);
      } else {
        setError(getErrorMessage(err, "Failed to load curriculum"));
      }
    } finally {
      setIsLoading(false);
    }
  }, [courseId, store]);

  useEffect(() => {
    fetchSections();
  }, [fetchSections]);

  const addSection = useCallback(
    async (payload: CreateSectionPayload) => {
      const section = await coursesService.createSection(courseId, payload);
      store([...sections, { ...section, lessons: [] }]);
      return section;
    },
    [courseId, sections, store],
  );

  const updateSection = useCallback(
    async (sectionId: string, payload: { title?: string }) => {
      const updated = await coursesService.updateSection(courseId, sectionId, payload);
      store(sections.map((section) => (section.id === sectionId ? { ...section, ...updated } : section)));
      return updated;
    },
    [courseId, sections, store],
  );

  const deleteSection = useCallback(
    async (sectionId: string) => {
      await coursesService.deleteSection(courseId, sectionId);
      store(sections.filter((section) => section.id !== sectionId));
    },
    [courseId, sections, store],
  );

  const addLessonWithVideo = useCallback(
    async (
      sectionId: string,
      payload: CreateLessonPayload,
      videoFile: File,
      onProgress?: (pct: number) => void,
    ) => {
      const lesson = await coursesService.createLessonWithVideo(
        courseId,
        sectionId,
        payload,
        videoFile,
        onProgress,
      );
      store(
        sections.map((section) => {
          if (section.id !== sectionId) return section;
          return { ...section, lessons: [...(section.lessons ?? []), lesson] };
        }),
      );
      return lesson;
    },
    [courseId, sections, store],
  );

  const updateLesson = useCallback(
    async (
      sectionId: string,
      lessonId: string,
      payload: { title?: string; position?: number },
    ) => {
      const updated = await coursesService.updateLesson(courseId, sectionId, lessonId, payload);
      store(
        sections.map((section) => {
          if (section.id !== sectionId) return section;
          return {
            ...section,
            lessons: (section.lessons ?? []).map((lesson) =>
              lesson.id === lessonId ? { ...lesson, ...updated } : lesson,
            ),
          };
        }),
      );
      return updated;
    },
    [courseId, sections, store],
  );

  const deleteLesson = useCallback(
    async (sectionId: string, lessonId: string) => {
      await coursesService.deleteLesson(courseId, sectionId, lessonId);
      store(
        sections.map((section) => {
          if (section.id !== sectionId) return section;
          return {
            ...section,
            lessons: (section.lessons ?? []).filter((lesson) => lesson.id !== lessonId),
          };
        }),
      );
    },
    [courseId, sections, store],
  );

  return {
    sections,
    source,
    isLoading,
    error,
    retry: fetchSections,
    reload: fetchSections,
    addSection,
    updateSection,
    deleteSection,
    addLessonWithVideo,
    updateLesson,
    deleteLesson,
  };
}
