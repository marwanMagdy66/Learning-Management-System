
import { createBrowserRouter, Navigate } from "react-router";
import { LandingPage } from "@/pages/LandingPage";
import { CoursesPage } from "@/pages/CoursesPage";
import { CourseDetailsPage } from "@/pages/CourseDetailsPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { VerifyResetCodePage } from "@/pages/auth/VerifyResetCodePage"; // NEW
import { UnauthorizedPage } from "@/pages/auth/UnauthorizedPage";
import { StudentDashboardOverviewPage } from "@/pages/dashboard/StudentDashboardOverviewPage";
import { StudentMyCoursesPage } from "@/pages/dashboard/StudentMyCoursesPage";
import { StudentOrdersPage } from "@/pages/dashboard/StudentOrdersPage";
import { PaymentReturnPage } from "@/pages/dashboard/PaymentReturnPage";
import { StudentProfilePage } from "@/pages/dashboard/StudentProfilePage";
import { CoursePlayerPage } from "@/pages/learning/CoursePlayerPage";
import { InstructorDashboardOverviewPage } from "@/pages/instructor/InstructorDashboardOverviewPage";
import { InstructorMyCoursesPage } from "@/pages/instructor/InstructorMyCoursesPage";
import { InstructorCreateCoursePage } from "@/pages/instructor/InstructorCreateCoursePage";
import { InstructorEditCoursePage } from "@/pages/instructor/InstructorEditCoursePage";
import { AdminDashboardOverviewPage } from "@/pages/admin/AdminDashboardOverviewPage";
import { AdminUsersPage } from "@/pages/admin/AdminUsersPage";
import { AdminCoursesPage } from "@/pages/admin/AdminCoursesPage";
import { ProtectedRoute, GuestOnlyRoute } from "@/components/auth/ProtectedRoute";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
export const router = createBrowserRouter([
  // Public Routes
  { path: "/", Component: LandingPage },
  { path: "/courses", Component: CoursesPage },
  { path: "/courses/:id", Component: CourseDetailsPage },
  { path: "/unauthorized", Component: UnauthorizedPage },

  // Guest Only Authentication Routes
  {
    path: "/login",
    element: (
      <GuestOnlyRoute>
        <LoginPage />
      </GuestOnlyRoute>
    ),
  },
  {
    path: "/register",
    element: (
      <GuestOnlyRoute>
        <RegisterPage />
      </GuestOnlyRoute>
    ),
  },
  {
    path: "/forgot-password",
    Component: ForgotPasswordPage,
  },

  // NEW: Password Reset Routes
  {
    path: "/verify-reset-code",
    Component: VerifyResetCodePage,
  },

  {
    path: "/reset-password",
    Component: ResetPasswordPage,
  },
  // Role-Protected Student Learning Environment
  {
    path: "/learn/:id",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT", "INSTRUCTOR", "ADMIN"]}>
        <CoursePlayerPage />
      </ProtectedRoute>
    ),
  },

  // Role-Protected Student Routes
  {
    path: "/student/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT", "INSTRUCTOR", "ADMIN"]}>
        <StudentDashboardOverviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/student/my-courses",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT", "INSTRUCTOR", "ADMIN"]}>
        <StudentMyCoursesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/student/orders",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT", "INSTRUCTOR", "ADMIN"]}>
        <StudentOrdersPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/payment/return",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT", "INSTRUCTOR", "ADMIN"]}>
        <PaymentReturnPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/student/profile",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT", "INSTRUCTOR", "ADMIN"]}>
        <StudentProfilePage />
      </ProtectedRoute>
    ),
  },

  // Role-Protected Instructor Routes
  {
    path: "/instructor/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["INSTRUCTOR", "ADMIN"]}>
        <InstructorDashboardOverviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/instructor/courses",
    element: (
      <ProtectedRoute allowedRoles={["INSTRUCTOR", "ADMIN"]}>
        <InstructorMyCoursesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/instructor/courses/new",
    element: (
      <ProtectedRoute allowedRoles={["INSTRUCTOR", "ADMIN"]}>
        <InstructorCreateCoursePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/instructor/courses/:id/edit",
    element: (
      <ProtectedRoute allowedRoles={["INSTRUCTOR", "ADMIN"]}>
        <InstructorEditCoursePage />
      </ProtectedRoute>
    ),
  },

  // Role-Protected Admin Routes
  {
    path: "/admin/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <AdminDashboardOverviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/users",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <AdminUsersPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/courses",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <AdminCoursesPage />
      </ProtectedRoute>
    ),
  },

  // Fallback
  { path: "*", Component: LandingPage },
]);
