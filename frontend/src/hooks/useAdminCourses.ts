import { useState, useEffect, useCallback, useMemo } from "react";
import { coursesService, type UpdateCoursePayload } from "@/services/coursesService";
import { getErrorMessage } from "@/services/apiClient";
import type { BackendCourse } from "@/types";

export type AdminCourseSort = "newest" | "price-asc" | "price-desc" | "title";

export function useAdminCourses(pageSize = 10) {
  const [courses, setCourses] = useState<BackendCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<AdminCourseSort>("newest");
  const [page, setPage] = useState(1);

  const fetchCourses = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await coursesService.getAllPublishedCourses();
      setCourses(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to load courses."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((course) => {
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.instructorId.toLowerCase().includes(q) ||
        (course.instructor?.name ?? "").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "price-asc") return Number(a.price) - Number(b.price);
      if (sort === "price-desc") return Number(b.price) - Number(a.price);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [courses, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedCourses = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredCourses.slice(start, start + pageSize);
  }, [filteredCourses, safePage, pageSize]);

  const updateCourse = useCallback(async (id: string, payload: UpdateCoursePayload) => {
    const updated = await coursesService.updateCourse(id, payload);
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    return updated;
  }, []);

  const deleteCourse = useCallback(async (id: string) => {
    await coursesService.deleteCourse(id);
    setCourses((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return {
    courses,
    paginatedCourses,
    totalFiltered: filteredCourses.length,
    isLoading,
    error,
    retry: fetchCourses,
    search,
    setSearch: (val: string) => {
      setSearch(val);
      setPage(1);
    },
    sort,
    setSort,
    page: safePage,
    setPage,
    totalPages,
    updateCourse,
    deleteCourse,
  };
}
