import { useState, useEffect, useCallback } from "react";
import { coursesService } from "@/services/coursesService";
import type { BackendCourse, BackendCourseQueryParams } from "@/types";

interface UseCoursesState {
  courses: BackendCourse[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook for fetching published courses from the NestJS backend.
 * Keeps UI components clean and free from direct fetch/API calls.
 */
export function useCourses(initialParams: BackendCourseQueryParams = {}) {
  const [params, setParams] = useState<BackendCourseQueryParams>(initialParams);
  const [state, setState] = useState<UseCoursesState>({
    courses: [],
    total: 0,
    page: params.page || 1,
    totalPages: 1,
    isLoading: false,
    error: null,
  });

  const fetchCourses = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await coursesService.getPublishedCourses(params);
      setState({
        courses: response.data,
        total: response.meta.total,
        page: response.meta.page,
        totalPages: response.meta.totalPages,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err : new Error("Failed to load courses"),
      }));
    }
  }, [params]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return {
    ...state,
    setParams,
    refetch: fetchCourses,
  };
}
