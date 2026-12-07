// ============================================================================
// Core Backend Entity Types (strictly aligned with NestJS + Prisma Backend)
// ============================================================================

export type UserRole = "ADMIN" | "INSTRUCTOR" | "STUDENT";

export type CourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type OrderStatus = "PENDING" | "PAID" | "CANCELLED";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED";

export interface BackendUser {
  id: string; // UUID
  email: string;
  name: string;
  phone?: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt?: string;
}

export interface BackendCourse {
  id: string; // UUID
  title: string;
  description: string;
  prerequisites?: string[];
  targetAudience?: string[];
  price: string | number; // Prisma Decimal comes as string or number over JSON
  status: CourseStatus;
  instructorId: string;
  instructor?: BackendUser;
  sections?: BackendSection[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendSection {
  id: string; // UUID
  title: string;
  position: number;
  courseId: string;
  lessons?: BackendLesson[];
  _count?: {
    lessons: number;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface BackendLesson {
  id: string; // UUID
  title: string;
  videoUrl?: string | null;
  videoPublicId?: string | null;
  position: number;
  sectionId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendOrder {
  id: string; // UUID
  studentId: string;
  status: OrderStatus;
  totalAmount: string | number;
  currency: string; // default 'EGP'
  items?: BackendOrderItem[];
  payments?: BackendPayment[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendOrderItem {
  id: string;
  orderId: string;
  courseId: string;
  price: string | number;
  course?: BackendCourse;
  createdAt: string;
}

export interface BackendPayment {
  id: string;
  orderId: string;
  amount: string | number;
  status: PaymentStatus;
  paymobIntentionId?: string | null;
  paymobOrderId?: string | null;
  transactionReference?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackendEnrollment {
  id: string;
  studentId?: string;
  courseId?: string;
  createdAt: string;
  updatedAt?: string;
  course: {
    id: string;
    title: string;
    description: string;
    price?: string | number;
    instructor?: {
      id: string;
      name: string;
    };
    _count?: {
      sections: number;
    };
  };
}

export interface BackendMyEnrollmentsResponse {
  enrollments: BackendEnrollment[];
  total: number;
}

export interface BackendCourseContent {
  id: string;
  title: string;
  description: string;
  sections: {
    id: string;
    title: string;
    position: number;
    lessons: {
      id: string;
      title: string;
      position: number;
      videoUrl: string | null;
      createdAt: string;
    }[];
  }[];
}

export interface BackendCourseProgressItem {
  courseId: string;
  courseTitle: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
}

export interface BackendLessonProgress {
  id: string;
  studentId: string;
  lessonId: string;
  completedAt: string;
}

export interface BackendCoursesResponse {
  data: BackendCourse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BackendCourseQueryParams {
  page?: number;
  limit?: number;
  search?: string;
}

// ============================================================================
// Frontend UI Compatible Course Model
// Adapts both backend responses and rich static showcase data
// ============================================================================

export interface CourseCardModel {
  // Required core backend properties
  id: string | number;
  title: string;
  price: number;
  description?: string | string[];

  // Optional backend / relation properties
  instructorName?: string;
  currency?: string; // e.g. "EGP" or "$"

  // Optional frontend presentation enrichments (handled gracefully if missing)
  category?: string;
  level?: string;
  duration?: string;
  lessonsCount?: number;
  rating?: number;
  reviewCount?: string | number;
  originalPrice?: number;
  thumbnailUrl?: string;
  instructorAvatar?: string;

  // Static mock compatibility fields
  instructor?: string;
  image?: string;
  avatar?: string;
  lessons?: number;
  reviews?: string | number;
}
