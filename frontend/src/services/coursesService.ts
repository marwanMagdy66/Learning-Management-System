import { apiClient } from "./apiClient";
import type {
  BackendCourse,
  BackendCoursesResponse,
  BackendCourseQueryParams,
  BackendSection,
  BackendLesson,
  CourseCardModel,
} from "@/types";

export interface CreateCoursePayload {
  title: string;
  description?: string;
  price: number;
  prerequisites?: string[];
  targetAudience?: string[];
}

export interface UpdateCoursePayload {
  title?: string;
  description?: string;
  price?: number;
  prerequisites?: string[];
  targetAudience?: string[];
}

export interface CreateSectionPayload {
  title: string;
  position: number;
}

export interface UpdateSectionPayload {
  title?: string;
}

export interface CreateLessonPayload {
  title: string;
  position: number;
}

export interface UpdateLessonPayload {
  title?: string;
  position?: number;
}

/**
 * Service to interact with the NestJS /courses, /sections, and /lessons endpoints.
 */
export const coursesService = {
  /**
   * Fetch published courses with pagination and optional search filter.
   */
  async getPublishedCourses(
    params: BackendCourseQueryParams = {},
  ): Promise<BackendCoursesResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", params.page.toString());
    if (params.limit) query.append("limit", params.limit.toString());
    if (params.search) query.append("search", params.search);

    const qs = query.toString();
    const endpoint = `/courses${qs ? `?${qs}` : ""}`;
    return apiClient.get<BackendCoursesResponse>(endpoint);
  },

  /**
   * Walk every page of GET /courses.
   * The catalog endpoint only returns published courses, with a maximum page size of 50.
   */
  async getAllPublishedCourses(): Promise<BackendCourse[]> {
    const first = await this.getPublishedCourses({ page: 1, limit: 50 });
    const courses = [...first.data];
    const totalPages = first.meta?.totalPages ?? 1;

    for (let page = 2; page <= totalPages; page += 1) {
      const next = await this.getPublishedCourses({ page, limit: 50 });
      courses.push(...next.data);
    }

    return courses;
  },

  /**
   * Fetch a single published course by ID.
   */
  async getCourseById(id: string): Promise<BackendCourse> {
    return apiClient.get<BackendCourse>(`/courses/${id}`);
  },

  /**
   * Create a new course (Role: INSTRUCTOR, ADMIN)
   * POST /courses
   */
  async createCourse(payload: CreateCoursePayload): Promise<BackendCourse> {
    return apiClient.post<BackendCourse>("/courses", payload);
  },

  /**
   * Update a course (Role: INSTRUCTOR, ADMIN)
   * PATCH /courses/:id
   */
  async updateCourse(
    id: string,
    payload: UpdateCoursePayload,
  ): Promise<BackendCourse> {
    return apiClient.patch<BackendCourse>(`/courses/${id}`, payload);
  },

  /**
   * Publish a course (Role: INSTRUCTOR, ADMIN)
   * PATCH /courses/:id/publish
   */
  async publishCourse(id: string): Promise<BackendCourse> {
    return apiClient.patch<BackendCourse>(`/courses/${id}/publish`);
  },

  /**
   * Delete a course (Role: INSTRUCTOR, ADMIN)
   * DELETE /courses/:id
   */
  async deleteCourse(id: string): Promise<{ message: string }> {
    return apiClient.delete<{ message: string }>(`/courses/${id}`);
  },

  // ---------------------------------------------------------------------------
  // Sections Management
  // ---------------------------------------------------------------------------

  /**
   * Fetch course curriculum sections.
   * GET /courses/:courseId/sections
   */
  async getCourseSections(courseId: string): Promise<BackendSection[]> {
    return apiClient.get<BackendSection[]>(`/courses/${courseId}/sections`);
  },

  /**
   * Create a section in a course (Role: INSTRUCTOR, ADMIN)
   * POST /courses/:courseId/sections
   */
  async createSection(
    courseId: string,
    payload: CreateSectionPayload,
  ): Promise<BackendSection> {
    return apiClient.post<BackendSection>(
      `/courses/${courseId}/sections`,
      payload,
    );
  },

  /**
   * Update a section (Role: INSTRUCTOR, ADMIN)
   * PATCH /courses/:courseId/sections/:sectionId
   */
  async updateSection(
    courseId: string,
    sectionId: string,
    payload: UpdateSectionPayload,
  ): Promise<BackendSection> {
    return apiClient.patch<BackendSection>(
      `/courses/${courseId}/sections/${sectionId}`,
      payload,
    );
  },

  /**
   * Delete a section (Role: INSTRUCTOR, ADMIN)
   * DELETE /courses/:courseId/sections/:sectionId
   */
  async deleteSection(
    courseId: string,
    sectionId: string,
  ): Promise<BackendSection> {
    return apiClient.delete<BackendSection>(
      `/courses/${courseId}/sections/${sectionId}`,
    );
  },

  // ---------------------------------------------------------------------------
  // Lessons Management
  // ---------------------------------------------------------------------------

  /**
   * Get all lessons in a section
   * GET /courses/:courseId/sections/:sectionId/lessons
   */
  async getLessonsBySection(
    courseId: string,
    sectionId: string,
  ): Promise<BackendLesson[]> {
    return apiClient.get<BackendLesson[]>(
      `/courses/${courseId}/sections/${sectionId}/lessons`,
    );
  },

  /**
   * Upload video lesson via multipart/form-data
   * POST /courses/:courseId/sections/:sectionId/lessons
   * Requires JWT and Multipart File (field 'video')
   */

  async createLessonWithVideo(
    courseId: string,
    sectionId: string,
    payload: CreateLessonPayload,
    videoFile: File,
    onProgress?: (pct: number) => void,
  ): Promise<BackendLesson> {
    const formData = new FormData();
    formData.append("title", payload.title);
    formData.append("position", payload.position.toString());
    formData.append("video", videoFile);

    const API_BASE_URL =
      (import.meta.env.VITE_API_URL as string) || "http://localhost:4000";

    return new Promise<BackendLesson>((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.open(
        "POST",
        `${API_BASE_URL}/courses/${courseId}/sections/${sectionId}/lessons`,
      );

      // Send the HttpOnly authentication cookie with the request.
      xhr.withCredentials = true;

      if (onProgress) {
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            onProgress(Math.round((e.loaded / e.total) * 100));
          }
        });
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText) as BackendLesson);
          } catch {
            reject(new Error("Invalid response from server"));
          }
        } else {
          let message = "Failed to upload video lesson";

          try {
            const data = JSON.parse(xhr.responseText) as {
              message?: string | string[];
            };

            if (Array.isArray(data.message) && data.message.length > 0) {
              message = data.message.join(", ");
            } else if (
              typeof data.message === "string" &&
              data.message.trim()
            ) {
              message = data.message;
            }
          } catch {
            // Keep fallback message.
          }

          reject(new Error(message));
        }
      };

      xhr.onerror = () =>
        reject(new Error("Network error during video upload"));

      xhr.send(formData);
    });
  },

  /**
   * Update lesson title or position (Role: INSTRUCTOR, ADMIN)
   * PATCH /courses/:courseId/sections/:sectionId/lessons/:lessonId
   */
  async updateLesson(
    courseId: string,
    sectionId: string,
    lessonId: string,
    payload: UpdateLessonPayload,
  ): Promise<BackendLesson> {
    return apiClient.patch<BackendLesson>(
      `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`,
      payload,
    );
  },

  /**
   * Delete lesson (Role: INSTRUCTOR, ADMIN)
   * DELETE /courses/:courseId/sections/:sectionId/lessons/:lessonId
   */
  async deleteLesson(
    courseId: string,
    sectionId: string,
    lessonId: string,
  ): Promise<{ message: string }> {
    return apiClient.delete<{ message: string }>(
      `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`,
    );
  },

  /**
   * Helper to normalize a backend course entity into the CourseCardModel interface.
   */
  adaptBackendCourseToCard(course: BackendCourse): CourseCardModel {
    return {
      id: course.id,
      title: course.title,
      description: course.description,
      price: Number(course.price) || 0,
      instructorName: course.instructor?.name ?? "Instructor",
      currency: "EGP",
      thumbnailUrl: undefined,
      category: undefined,
      level: undefined,
      duration: undefined,
      lessonsCount: course.sections?.reduce(
        (acc, sec) => acc + (sec._count?.lessons ?? sec.lessons?.length ?? 0),
        0,
      ),
      rating: undefined,
      reviewCount: undefined,
    };
  },
};
