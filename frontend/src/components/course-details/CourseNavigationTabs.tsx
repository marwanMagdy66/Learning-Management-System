import { useEffect, useState } from "react";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "learn", label: "What you'll learn" },
  { id: "curriculum", label: "Curriculum" },
  { id: "requirements", label: "Requirements" },
  { id: "instructor", label: "Instructor" },
  { id: "reviews", label: "Reviews" },
];

export function CourseNavigationTabs() {
  const [activeTab, setActiveTab] = useState("overview");

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -90; // offset for sticky navbar + tabs
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
      setActiveTab(id);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 120;
      for (let i = tabs.length - 1; i >= 0; i--) {
        const el = document.getElementById(tabs[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveTab(tabs[i].id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      aria-label="Course section navigation"
      className="sticky top-14 z-20 border-b border-line bg-canvas/95 backdrop-blur-md"
    >
      <div className="container-page flex items-center gap-1 overflow-x-auto py-2.5 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => scrollToSection(tab.id)}
            className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
              activeTab === tab.id
                ? "bg-brand-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-white hover:text-brand-950"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
