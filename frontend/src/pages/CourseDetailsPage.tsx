import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CourseCurriculum } from "@/components/course-details/CourseCurriculum";
import { CourseHero } from "@/components/course-details/CourseHero";
import { CourseInstructorSection } from "@/components/course-details/CourseInstructorSection";
import { CourseNavigationTabs } from "@/components/course-details/CourseNavigationTabs";
import { CourseRequirements } from "@/components/course-details/CourseRequirements";
import { CourseReviewsSection } from "@/components/course-details/CourseReviewsSection";
import { MobileBottomBar } from "@/components/course-details/MobileBottomBar";
import { RelatedCoursesSection } from "@/components/course-details/RelatedCoursesSection";
import { StickyPurchaseCard } from "@/components/course-details/StickyPurchaseCard";
import { VideoPreviewModal } from "@/components/course-details/VideoPreviewModal";
import { WhatYouWillLearn } from "@/components/course-details/WhatYouWillLearn";
import { getCourseDetailById, type CourseDetail } from "@/data/courseDetails";
import { coursesService } from "@/services/coursesService";
import { useCoursePurchase } from "@/hooks/useCoursePurchase";

function CourseDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-canvas animate-pulse" aria-hidden="true">
      <div className="bg-brand-950 pb-16 pt-32">
        <div className="container-page space-y-5">
          <div className="h-4 w-48 rounded bg-white/10" />
          <div className="h-10 w-3/4 rounded-xl bg-white/15" />
          <div className="h-6 w-1/2 rounded bg-white/10" />
          <div className="flex gap-4">
            <div className="h-6 w-24 rounded bg-white/10" />
            <div className="h-6 w-32 rounded bg-white/10" />
          </div>
        </div>
      </div>
      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px]">
          <div className="space-y-8">
            <div className="h-48 rounded-2xl bg-slate-200" />
            <div className="h-64 rounded-2xl bg-slate-200" />
            <div className="h-40 rounded-2xl bg-slate-200" />
          </div>
          <div className="h-96 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function CourseDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLessonId, setPreviewLessonId] = useState<string | undefined>(undefined);
  const {
    isEnrolled,
    pendingOrder,
    purchasing,
    purchaseError,
    startPurchase,
  } = useCoursePurchase(typeof course?.id === "string" ? course.id : id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!id) {
      setCourse(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    // Numeric IDs fall back to static showcase entries; UUIDs load from backend.
    const isNumericId = /^\d+$/.test(id);
    if (isNumericId) {
      const found = getCourseDetailById(Number.parseInt(id, 10));
      setCourse(found);
      setLoading(false);
      return;
    }

    coursesService
      .getCourseById(id)
      .then((backendCourse) => {
        if (cancelled) return;
        const sections = backendCourse.sections ?? [];
        const totalLessons = sections.reduce(
          (sum, sec) => sum + (sec._count?.lessons ?? sec.lessons?.length ?? 0),
          0,
        );
        const adapted: CourseDetail = {
          id: backendCourse.id,
          title: backendCourse.title,
          price: Number(backendCourse.price) || 0,
          currency: "EGP",
          instructor: backendCourse.instructor?.name ?? "Instructor",
          category: "",
          level: "",
          duration: "",
          lessons: totalLessons,
          rating: 0,
          reviews: "",
          image: "",
          avatar: "",
          description: backendCourse.description ? [backendCourse.description] : [],
          requirements: Array.isArray(backendCourse.prerequisites)
            ? backendCourse.prerequisites
            : [],
          targetAudience: Array.isArray(backendCourse.targetAudience)
            ? backendCourse.targetAudience
            : [],
          lastUpdated: new Date(backendCourse.updatedAt).toLocaleDateString(),
          curriculum: sections.map((section) => ({
            id: section.id,
            title: section.title,
            position: section.position,
            lessons: (section.lessons ?? []).map((lesson) => ({
              id: lesson.id,
              title: lesson.title,
              position: lesson.position,
              type: "video",
            })),
          })),
        };
        setCourse(adapted);
      })
      .catch(() => {
        if (!cancelled) setCourse(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleOpenPreview = (lessonId?: string) => {
    setPreviewLessonId(lessonId);
    setPreviewOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <CourseDetailsSkeleton />
        <Footer />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-canvas">
        <Header />
        <main className="container-page flex min-h-[70vh] flex-col items-center justify-center pb-20 pt-36 text-center">
          <div className="grid size-16 place-items-center rounded-2xl bg-violet-100 text-violet-600">
            <BookOpen size={28} />
          </div>
          <h1 className="mt-6 text-2xl font-extrabold text-brand-950 sm:text-3xl">
            Course Not Found
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted">
            The course you are looking for may have been moved, renamed, or is currently unavailable.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => navigate("/courses")}
              className="btn-primary"
            >
              <ArrowLeft size={16} /> Explore All Courses
            </button>
            <Link to="/" className="btn-secondary">
              Back to Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Header />

      <main>
        {/* Course Hero Section */}
        <CourseHero
          course={course}
          onOpenPreview={() => handleOpenPreview()}
        />

        {/* Section Navigation Sticky Bar */}
        <CourseNavigationTabs />

        {/* Main Content Area */}
        <div className="container-page py-10 lg:py-14">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]">
            {/* Left Column: Learning Content */}
            <div className="space-y-12">
              {course.whatYouWillLearn?.length ? (
                <WhatYouWillLearn outcomes={course.whatYouWillLearn} />
              ) : null}

              <CourseCurriculum
                curriculum={course.curriculum}
                totalLessons={course.lessons}
                totalDuration={course.duration}
                onPreviewLesson={(lessonId) => handleOpenPreview(lessonId)}
              />

              <CourseRequirements
                requirements={course.requirements || []}
                targetAudience={course.targetAudience || []}
                description={course.description}
              />

              {course.instructorDetails && (
                <CourseInstructorSection instructor={course.instructorDetails} />
              )}

              {course.reviewsList?.length && course.ratingDistribution?.length ? (
                <CourseReviewsSection
                  averageRating={course.rating || 5}
                  totalReviews={course.reviews?.toString() || "0"}
                  ratingDistribution={course.ratingDistribution}
                  reviews={course.reviewsList}
                />
              ) : null}
            </div>

            {/* Right Column: Sticky Purchase Card (Desktop) */}
            <div className="relative">
              <StickyPurchaseCard
                course={course}
                onOpenPreview={() => handleOpenPreview()}
                isEnrolled={isEnrolled}
                hasPendingOrder={Boolean(pendingOrder)}
                purchasing={purchasing}
                purchaseError={purchaseError}
                onBuyCourse={startPurchase}
              />
            </div>
          </div>
        </div>

        {/* Related Courses Carousel / Grid */}
        <RelatedCoursesSection currentCourse={course} />
      </main>

      {/* Mobile Fixed Bottom CTA Bar */}
      <MobileBottomBar
        course={course}
        onOpenPreview={() => handleOpenPreview()}
        isEnrolled={isEnrolled}
        hasPendingOrder={Boolean(pendingOrder)}
        purchasing={purchasing}
        onBuyCourse={startPurchase}
      />

      {/* Video Preview Modal */}
      <VideoPreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        course={course}
        initialLessonId={previewLessonId}
      />

      <Footer />
    </div>
  );
}
