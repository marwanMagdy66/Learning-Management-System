import { useState, useEffect, useMemo, useCallback } from "react";
import { coursesService } from "@/services/coursesService";
import type { BackendCourseQueryParams, CourseCardModel } from "@/types";

export interface CourseMarketplaceFilters {
  search: string;
  price: "all" | "free" | "paid";
  sort: "Newest" | "Price: Low to High" | "Price: High to Low";
}

interface UseCourseMarketplaceOptions {
  pageSize?: number;
  initialFilters?: Partial<CourseMarketplaceFilters>;
}

export function useCourseMarketplace({
  pageSize = 6,
  initialFilters = {},
}: UseCourseMarketplaceOptions = {}) {
  const [filters, setFilters] = useState<CourseMarketplaceFilters>({
    search: initialFilters.search ?? "",
    price: initialFilters.price ?? "all",
    sort: initialFilters.sort ?? "Newest",
  });

  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [serverCourses, setServerCourses] = useState<CourseCardModel[]>([]);
  const [serverTotal, setServerTotal] = useState<number>(0);
  const [serverTotalPages, setServerTotalPages] = useState<number>(1);

  const updateFilter = useCallback(
    <K extends keyof CourseMarketplaceFilters>(key: K, value: CourseMarketplaceFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setPage(1);
    },
    [],
  );

  const clearFilters = useCallback(() => {
    setFilters({
      search: "",
      price: "all",
      sort: "Newest",
    });
    setPage(1);
  }, []);

  const fetchBackendData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const queryParams: BackendCourseQueryParams = {
        page,
        limit: pageSize,
        search: filters.search.trim() ? filters.search.trim() : undefined,
      };
      const response = await coursesService.getPublishedCourses(queryParams);
      const adapted = response.data.map(coursesService.adaptBackendCourseToCard);
      setServerCourses(adapted);
      setServerTotal(response.meta.total);
      setServerTotalPages(Math.max(1, response.meta.totalPages));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, filters.search]);

  useEffect(() => {
    fetchBackendData();
  }, [fetchBackendData]);

  const visibleCourses = useMemo(() => {
    const filtered = serverCourses.filter((course) => {
      if (filters.price === "free") return course.price === 0;
      if (filters.price === "paid") return course.price > 0;
      return true;
    });

    if (filters.sort === "Price: Low to High") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (filters.sort === "Price: High to Low") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [serverCourses, filters.price, filters.sort]);

  const activeFilterCount = filters.price !== "all" ? 1 : 0;

  return {
    filters,
    updateFilter,
    clearFilters,
    page,
    setPage,
    totalPages: serverTotalPages,
    totalCourses: filters.price === "all" ? serverTotal : visibleCourses.length,
    visibleCourses,
    activeFilterCount,
    isLoading,
    error,
    retry: fetchBackendData,
  };
}
