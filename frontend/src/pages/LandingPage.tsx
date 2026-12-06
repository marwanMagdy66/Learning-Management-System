import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import {
  CategoriesSection,
  CoursesSection,
  CtaSection,
  InstructorsSection,
  TestimonialsSection,
  TrustStats,
  ValueSection,
} from "@/components/LandingSections";
import { Footer } from "@/components/Footer";

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Header />
      <main>
        <Hero />
        <TrustStats />
        <CategoriesSection />
        <CoursesSection />
        <ValueSection />
        <InstructorsSection />
        <TestimonialsSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
