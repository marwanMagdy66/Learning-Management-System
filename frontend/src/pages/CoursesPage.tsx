import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "react-router";
import { CourseCard } from "@/components/CourseCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Motion";
import { useCourseMarketplace, type CourseMarketplaceFilters } from "@/hooks/useCourseMarketplace";

const sorts = ["Newest", "Price: Low to High", "Price: High to Low"] as const;

function CourseSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white" aria-hidden="true">
      <div className="aspect-[16/10] animate-pulse bg-slate-200" />
      <div className="space-y-4 p-5">
        <div className="h-7 w-32 animate-pulse rounded-full bg-slate-100" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-3 w-3/5 animate-pulse rounded bg-slate-100" />
        <div className="h-px bg-line" />
        <div className="flex justify-between">
          <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-12 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

type FilterPanelProps = {
  price: CourseMarketplaceFilters["price"];
  setPrice: (value: CourseMarketplaceFilters["price"]) => void;
  clearFilters: () => void;
};

function FilterPanel({ price, setPrice, clearFilters }: FilterPanelProps) {
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-brand-950">
          <SlidersHorizontal size={16} /> Filters
        </h2>
        <button
          onClick={clearFilters}
          className="text-[11px] font-bold text-violet-600 hover:underline"
        >
          Clear all
        </button>
      </div>

      <fieldset>
        <legend className="mb-3 text-xs font-extrabold text-brand-950">Price</legend>
        <div className="grid grid-cols-3 gap-2">
          {(["all", "free", "paid"] as const).map((value) => (
            <button
              type="button"
              key={value}
              onClick={() => setPrice(value)}
              className={`rounded-lg border px-2 py-2 text-[11px] font-bold capitalize transition ${
                price === value
                  ? "border-violet-600 bg-violet-50 text-violet-700"
                  : "border-line bg-white text-slate-500 hover:border-violet-200"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("q") ?? "";
  const [draftSearch, setDraftSearch] = useState(initialSearch);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const {
    filters,
    updateFilter,
    clearFilters,
    page,
    setPage,
    totalPages,
    totalCourses,
    visibleCourses,
    activeFilterCount,
    isLoading,
    error,
    retry,
  } = useCourseMarketplace({
    pageSize: 6,
    initialFilters: {
      search: initialSearch,
    },
  });

  useEffect(() => {
    if (!isLoading) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page, isLoading]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = draftSearch.trim();
    updateFilter("search", query);
    setSearchParams(query ? { q: query } : {});
  };

  const handleClearAll = () => {
    clearFilters();
    setDraftSearch("");
    setSearchParams({});
  };

  const filterProps: FilterPanelProps = {
    price: filters.price,
    setPrice: (val) => updateFilter("price", val),
    clearFilters: handleClearAll,
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-canvas">
      <Header />
      <main>
        <section className="relative overflow-hidden border-b border-line bg-[#f0eff9] pb-14 pt-32 lg:pb-18">
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="container-page relative">
            <Reveal>
              <span className="eyebrow">
                <Sparkles size={13} /> Explore the catalog
              </span>
              <h1 className="mt-5 max-w-4xl text-[clamp(2.5rem,5vw,4.7rem)] font-extrabold leading-[1.02] tracking-[-.055em] text-brand-950">
                Find the course that moves you forward.
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-muted sm:text-base">
                Browse published courses created by instructors on the platform.
              </p>
              <form
                onSubmit={submitSearch}
                className="mt-8 flex max-w-3xl flex-col gap-2 rounded-2xl border border-white bg-white p-2 shadow-soft sm:flex-row"
              >
                <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                  <Search size={20} className="shrink-0 text-slate-400" />
                  <input
                    value={draftSearch}
                    onChange={(event) => setDraftSearch(event.target.value)}
                    placeholder="Search by course title or keyword"
                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
                  />
                </label>
                <button type="submit" className="btn-primary px-6">
                  Search courses
                </button>
              </form>
            </Reveal>
          </div>
        </section>

        <section className="container-page py-12">
          <div className="grid items-start gap-8 lg:grid-cols-[230px_1fr]">
            <aside className="sticky top-28 hidden rounded-2xl border border-line bg-white p-5 lg:block">
              <FilterPanel {...filterProps} />
            </aside>

            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-brand-950">
                    {filters.search ? `Results for “${filters.search}”` : "Published courses"}
                  </h2>
                  <p className="mt-1 text-[11px] text-slate-500" aria-live="polite">
                    {totalCourses} {totalCourses === 1 ? "course" : "courses"} found
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setFiltersOpen(true)}
                    className="relative flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-xs font-bold lg:hidden"
                  >
                    <Filter size={15} /> Filters
                    {!!activeFilterCount && (
                      <span className="grid size-5 place-items-center rounded-full bg-violet-600 text-[9px] text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                  <label className="relative">
                    <span className="sr-only">Sort courses</span>
                    <select
                      value={filters.sort}
                      onChange={(event) =>
                        updateFilter("sort", event.target.value as (typeof sorts)[number])
                      }
                      className="min-h-11 appearance-none rounded-xl border border-line bg-white py-2 pl-4 pr-10 text-[11px] font-bold text-brand-900 outline-none focus:border-violet-500"
                    >
                      {sorts.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </label>
                </div>
              </div>

              {/* Error State */}
              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center">
                  <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-rose-100 text-rose-600">
                    <AlertCircle size={22} />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-brand-950">
                    Unable to load courses
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-600">{error}</p>
                  <button
                    onClick={retry}
                    className="btn-primary mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs"
                  >
                    <RotateCcw size={14} /> Retry
                  </button>
                </div>
              ) : isLoading ? (
                <div
                  className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                  aria-label="Loading courses"
                >
                  {Array.from({ length: 6 }).map((_, index) => (
                    <CourseSkeleton key={index} />
                  ))}
                </div>
              ) : visibleCourses.length ? (
                <motion.div
                  key={`${page}-${filters.sort}-${filters.price}-${filters.search}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                >
                  {visibleCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
                  <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-violet-50 text-violet-600">
                    <Search size={23} />
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold text-brand-950">No courses found</h3>
                  <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-muted">
                    {filters.search
                      ? `No published courses matched your search for “${filters.search}”.`
                      : "There are no published courses matching your current filters yet."}
                  </p>
                  {(filters.search || filters.price !== "all") && (
                    <button onClick={handleClearAll} className="btn-primary mt-6">
                      Clear search and filters
                    </button>
                  )}
                </div>
              )}

              {!isLoading && !error && totalPages > 1 && (
                <nav
                  className="mt-10 flex items-center justify-center gap-2"
                  aria-label="Pagination"
                >
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="grid size-10 place-items-center rounded-xl border border-line bg-white text-brand-900 transition hover:border-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }).map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setPage(index + 1)}
                      className={`size-10 rounded-xl text-xs font-extrabold transition ${
                        page === index + 1
                          ? "bg-brand-900 text-white"
                          : "border border-line bg-white text-slate-500 hover:border-violet-300"
                      }`}
                      aria-current={page === index + 1 ? "page" : undefined}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="grid size-10 place-items-center rounded-xl border border-line bg-white text-brand-900 transition hover:border-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ArrowRight size={16} />
                  </button>
                </nav>
              )}
            </div>
          </div>
        </section>
      </main>

      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-brand-950/45 backdrop-blur-sm lg:hidden"
            onMouseDown={(event) => event.target === event.currentTarget && setFiltersOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 280 }}
              className="absolute right-0 top-0 h-full w-[min(88vw,390px)] overflow-y-auto bg-canvas p-5 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <p className="text-base font-extrabold text-brand-950">Refine courses</p>
                <button
                  onClick={() => setFiltersOpen(false)}
                  className="grid size-10 place-items-center rounded-xl border border-line bg-white"
                  aria-label="Close filters"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5">
                <FilterPanel {...filterProps} />
              </div>
              <button
                onClick={() => setFiltersOpen(false)}
                className="btn-primary sticky bottom-4 mt-5 w-full"
              >
                Show {totalCourses} courses
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <Footer />
    </div>
  );
}
