import { useState, useEffect, useCallback, useMemo } from "react";
import { coursesService } from "@/services/coursesService";
import { listRememberedCourses } from "@/services/instructorCourseCache";
import { getErrorMessage } from "@/services/apiClient";
import { useAuth } from "@/context/AuthContext";
import type { BackendCourse } from "@/types";

function isOwnedBy(course: BackendCourse, userId: string) {
  return course.instructorId === userId;
}

export function useInstructorCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<BackendCourse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    if (!user) {
      setCourses([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const published = await coursesService.getAllPublishedCourses();
      const publishedMine = published.filter((course) => isOwnedBy(course, user.id));
      const publishedIds = new Set(publishedMine.map((course) => course.id));

      // Drafts are not returned by GET /courses. Keep only records this session
      // received from create, update, or publish, and let the catalog win on id.
      const sessionOnly = listRememberedCourses().filter(
        (course) =>
          isOwnedBy(course, user.id) &&
          !publishedIds.has(course.id) &&
          course.status !== "PUBLISHED",
      );

      const merged = [...publishedMine, ...sessionOnly].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
      setCourses(merged);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to load instructor courses"));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const publishedCourses = useMemo(
    () => courses.filter((course) => course.status === "PUBLISHED"),
    [courses],
  );

  const sessionDrafts = useMemo(
    () => courses.filter((course) => course.status === "DRAFT"),
    [courses],
  );

  return {
    courses,
    publishedCourses,
    sessionDrafts,
    publishedCount: publishedCourses.length,
    sessionDraftCount: sessionDrafts.length,
    isLoading,
    error,
    retry: fetchCourses,
  };
}
