import type { BackendCourse, BackendSection } from "@/types";

const COURSES_KEY = "lms.instructor.ownedCourses";
const CURRICULUM_KEY = "lms.instructor.curriculum";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Session storage can be unavailable. The server remains the source of truth. */
  }
}

/**
 * Remembers course records returned by create, update, or publish.
 * GET /courses only lists published courses, so drafts cannot be reloaded from the catalog.
 */
export function listRememberedCourses(): BackendCourse[] {
  const courses = readJson<BackendCourse[]>(COURSES_KEY, []);
  return Array.isArray(courses) ? courses : [];
}

export function readRememberedCourse(courseId: string): BackendCourse | null {
  return listRememberedCourses().find((course) => course.id === courseId) ?? null;
}

export function rememberCourse(course: BackendCourse) {
  const courses = listRememberedCourses().filter((item) => item.id !== course.id);
  courses.unshift(course);
  writeJson(COURSES_KEY, courses);
}

export function forgetCourse(courseId: string) {
  writeJson(
    COURSES_KEY,
    listRememberedCourses().filter((course) => course.id !== courseId),
  );
  forgetCurriculum(courseId);
}

export function readRememberedCurriculum(courseId: string): BackendSection[] {
  const all = readJson<Record<string, BackendSection[]>>(CURRICULUM_KEY, {});
  const sections = all[courseId];
  return Array.isArray(sections) ? sections : [];
}

export function rememberCurriculum(courseId: string, sections: BackendSection[]) {
  const all = readJson<Record<string, BackendSection[]>>(CURRICULUM_KEY, {});
  all[courseId] = sections;
  writeJson(CURRICULUM_KEY, all);
}

export function forgetCurriculum(courseId: string) {
  const all = readJson<Record<string, BackendSection[]>>(CURRICULUM_KEY, {});
  delete all[courseId];
  writeJson(CURRICULUM_KEY, all);
}
