import { useState, useEffect, useCallback, useMemo } from "react";
import { enrollmentsService } from "@/services/enrollmentsService";
import type { BackendEnrollment, BackendCourseProgressItem } from "@/types";

export interface EnrolledCourseWithProgress {
  enrollmentId: string;
  enrolledAt: string;
  courseId: string;
  title: string;
  description: string;
  price?: string | number;
  instructorName: string;
  sectionsCount: number;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  isCompleted: boolean;
  isInProgress: boolean;
}

export function useStudentDashboard() {
  const [enrollments, setEnrollments] = useState<BackendEnrollment[]>([]);
  const [progressList, setProgressList] = useState<BackendCourseProgressItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [enrollmentsRes, progressRes] = await Promise.all([
        enrollmentsService.getMyEnrollments().catch((err) => {
          console.warn("Failed to fetch enrollments:", err);
          return { enrollments: [], total: 0 };
        }),
        enrollmentsService.getMyProgress().catch((err) => {
          console.warn("Failed to fetch progress:", err);
          return [] as BackendCourseProgressItem[];
        }),
      ]);

      setEnrollments(enrollmentsRes.enrollments || []);
      setProgressList(progressRes || []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load dashboard data";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Merge enrollments with their real progress stats
  const enrolledCoursesWithProgress: EnrolledCourseWithProgress[] = useMemo(() => {
    return enrollments.map((enr) => {
      const prog = progressList.find((p) => p.courseId === enr.course.id);
      const totalLessons = prog ? prog.totalLessons : 0;
      const completedLessons = prog ? prog.completedLessons : 0;
      const progressPercentage = prog ? prog.progressPercentage : 0;
      const isCompleted = totalLessons > 0 && completedLessons >= totalLessons;
      const isInProgress = !isCompleted && completedLessons > 0;

      return {
        enrollmentId: enr.id,
        enrolledAt: enr.createdAt,
        courseId: enr.course.id,
        title: enr.course.title,
        description: enr.course.description,
        price: enr.course.price,
        instructorName: enr.course.instructor?.name || "Instructor",
        sectionsCount: enr.course._count?.sections || 0,
        totalLessons,
        completedLessons,
        progressPercentage,
        isCompleted,
        isInProgress,
      };
    });
  }, [enrollments, progressList]);

  // Metrics
  const totalEnrolled = enrolledCoursesWithProgress.length;
  const inProgressCount = enrolledCoursesWithProgress.filter((c) => c.isInProgress).length;
  const completedCount = enrolledCoursesWithProgress.filter((c) => c.isCompleted).length;

  // The primary course to continue learning (most recently active or first enrolled in progress)
  const continueLearningCourse = useMemo(() => {
    // Prefer one in-progress, else first available
    return (
      enrolledCoursesWithProgress.find((c) => c.isInProgress) ||
      enrolledCoursesWithProgress[0] ||
      null
    );
  }, [enrolledCoursesWithProgress]);

  return {
    enrolledCourses: enrolledCoursesWithProgress,
    totalEnrolled,
    inProgressCount,
    completedCount,
    continueLearningCourse,
    isLoading,
    error,
    retry: fetchData,
  };
}
