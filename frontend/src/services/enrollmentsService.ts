import { apiClient } from "./apiClient";
import type {
  BackendMyEnrollmentsResponse,
  BackendEnrollment,
  BackendCourseContent,
  BackendCourseProgressItem,
  BackendLessonProgress,
} from "@/types";

/**
 * Service to interact with the NestJS /enrollments and /progress endpoints.
 * Backend endpoints:
 * - GET /enrollments -> { enrollments: Enrollment[], total: number }
 * - GET /enrollments/:courseId -> Enrollment
 * - GET /enrollments/:courseId/content -> Course with sections & lessons
 * - GET /progress -> CourseProgressItem[]
 * - POST /progress/:lessonId/complete -> { message: string, progress: LessonProgress }
 */
export const enrollmentsService = {
  /**
   * Fetch all courses enrolled by the authenticated student.
   */
  async getMyEnrollments(): Promise<BackendMyEnrollmentsResponse> {
    return apiClient.get<BackendMyEnrollmentsResponse>("/enrollments");
  },

  /**
   * Fetch a single enrollment by course ID.
   */
  async getOneEnrollment(courseId: string): Promise<BackendEnrollment> {
    return apiClient.get<BackendEnrollment>(`/enrollments/${courseId}`);
  },

  /**
   * Fetch the course content (sections and lessons) if enrolled.
   */
  async getCourseContent(courseId: string): Promise<BackendCourseContent> {
    return apiClient.get<BackendCourseContent>(`/enrollments/${courseId}/content`);
  },

  /**
   * Fetch overall progress summary across all enrolled courses.
   */
  async getMyProgress(): Promise<BackendCourseProgressItem[]> {
    return apiClient.get<BackendCourseProgressItem[]>("/progress");
  },

  /**
   * Mark a lesson as completed.
   */
  async completeLesson(lessonId: string): Promise<{ message: string; progress: BackendLessonProgress }> {
    return apiClient.post<{ message: string; progress: BackendLessonProgress }>(
      `/progress/${lessonId}/complete`,
    );
  },
};
