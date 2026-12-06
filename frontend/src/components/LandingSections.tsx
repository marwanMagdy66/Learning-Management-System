import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Code2,
  Database,
  Layers3,
  PanelsTopLeft,
  PenTool,
  ShieldCheck,
  Sparkles,
  Star,
  Clock3,
  TrendingUp,
  Users,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Link } from "react-router";
import { categories, instructors, testimonials } from "@/data/landing";
import { useCourses } from "@/hooks/useCourses";
import { coursesService } from "@/services/coursesService";
import { CourseCard } from "./CourseCard";
import { Reveal } from "./Motion";

const iconMap: Record<string, LucideIcon> = {
  Code2,
  Database,
  PanelsTopLeft,
  PenTool,
  BrainCircuit,
  ChartNoAxesCombined,
  ShieldCheck,
  BriefcaseBusiness,
};
const tones: Record<string, string> = {
  violet: "bg-violet-100 text-violet-700",
  blue: "bg-blue-100 text-blue-700",
  cyan: "bg-cyan-100 text-cyan-700",
  rose: "bg-rose-100 text-rose-700",
  amber: "bg-amber-100 text-amber-700",
  indigo: "bg-indigo-100 text-indigo-700",
  emerald: "bg-emerald-100 text-emerald-700",
  slate: "bg-slate-200 text-slate-700",
};

function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (reduce) {
      setCount(value);
      return;
    }
    let frame = 0;
    const total = 55;
    const tick = () => {
      frame += 1;
      setCount(Math.round(value * (1 - Math.pow(1 - frame / total, 3))));
      if (frame < total) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [seen, value, reduce]);
  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

// Note: Currently displaying placeholder statistics during Phase 1.
// Architecture prepared to be hydrated from backend analytics or aggregated counts in integration phase.
export interface TrustStatItem {
  n: number;
  suffix?: string;
  label: string;
}

export function TrustStats({ customStats }: { customStats?: TrustStatItem[] } = {}) {
  const stats: TrustStatItem[] = customStats || [
    { n: 58, suffix: "K+", label: "Students learning" },
    { n: 420, suffix: "+", label: "Courses available" },
    { n: 160, suffix: "+", label: "Expert instructors" },
    { n: 96, suffix: "%", label: "Student satisfaction" },
  ];
  return (
    <section className="border-y border-line bg-white">
      <div className="container-page grid grid-cols-2 divide-x divide-y divide-line md:grid-cols-4 md:divide-y-0">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`px-4 py-8 text-center lg:py-10 ${i === 2 ? "md:border-l" : ""}`}
          >
            <p className="text-2xl font-extrabold tracking-tight text-brand-900 sm:text-3xl">
              <Counter value={s.n} suffix={s.suffix} />
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500 sm:text-xs">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoriesSection() {
  const [selected, setSelected] = useState("");
  return (
    <section id="categories" className="section-space">
      <div className="container-page">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <Sparkles size={13} /> Explore by topic
            </span>
            <h2 className="section-title mt-4 text-brand-950">Explore Skills That Matter.</h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-muted">
            Curated paths for the skills shaping today’s teams and tomorrow’s opportunities.
          </p>
        </Reveal>
        <div className="mt-11 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, i) => {
            const Icon = iconMap[category.icon];
            const active = selected === category.name;
            return (
              <Reveal key={category.name} delay={i * 0.035}>
                <button
                  onClick={() => setSelected(active ? "" : category.name)}
                  className={`group flex min-h-36 w-full flex-col items-start justify-between rounded-2xl border p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-card ${active ? "border-violet-400 bg-brand-900 text-white" : "border-line bg-white hover:border-violet-200"}`}
                >
                  <span
                    className={`grid size-11 place-items-center rounded-xl ${active ? "bg-white/10 text-white" : tones[category.tone]}`}
                  >
                    <Icon size={21} />
                  </span>
                  <span className="mt-5 flex w-full items-end justify-between gap-3">
                    <span>
                      <strong className="block text-sm font-extrabold">{category.name}</strong>
                      <span
                        className={`mt-1 block text-[11px] ${active ? "text-white/55" : "text-slate-400"}`}
                      >
                        {category.count} courses
                      </span>
                    </span>
                    <ArrowRight
                      size={16}
                      className={`shrink-0 transition-transform group-hover:translate-x-1 ${active ? "text-white" : "text-slate-300"}`}
                    />
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
        {selected && (
          <p className="mt-5 text-center text-xs font-semibold text-violet-600" role="status">
            Showing interest in {selected}. Full filtering arrives in the course catalog.
          </p>
        )}
      </div>
    </section>
  );
}

export function CoursesSection() {
  const { courses, isLoading, error, refetch } = useCourses({ page: 1, limit: 6 });
  const cards = courses.map(coursesService.adaptBackendCourseToCard);

  return (
    <section id="courses" className="section-space bg-[#f0eff9]">
      <div className="container-page">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <TrendingUp size={13} /> Learner favorites
            </span>
            <h2 className="section-title mt-4 text-brand-950">
              Popular Courses to
              <br className="hidden sm:block" /> Get You Started.
            </h2>
          </div>
          <Link to="/courses" className="btn-secondary w-fit">
            View All Courses <ArrowRight size={16} />
          </Link>
        </Reveal>

        {isLoading ? (
          <div className="mt-11 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-line bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-11 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="text-sm font-bold text-rose-900">Unable to load featured courses</p>
            <p className="mt-1 text-xs text-rose-700">{error.message}</p>
            <button onClick={refetch} className="btn-secondary mt-4 text-xs">
              Retry
            </button>
          </div>
        ) : cards.length === 0 ? (
          <div className="mt-11 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-extrabold text-brand-950">No published courses yet</p>
            <p className="mt-1 text-xs text-muted">
              Published instructor courses will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-11 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((course, i) => (
              <Reveal key={course.id} delay={(i % 3) * 0.06}>
                <CourseCard course={course} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ValueSection() {
  const items = [
    [
      "Expert instructors",
      "Learn with practitioners who bring current, real-world experience.",
      Users,
    ],
    ["Practical learning", "Build useful projects, not just theoretical knowledge.", Layers3],
    ["Flexible schedule", "Learn in focused sessions that work around your life.", Clock3],
    ["Lifetime access", "Return to every purchased course whenever you need it.", WifiOff],
    ["Progress tracking", "See your momentum and always know what comes next.", TrendingUp],
    ["Real-world skills", "Follow curricula shaped by the work teams do today.", BriefcaseBusiness],
  ] as const;
  return (
    <section className="section-space overflow-hidden bg-brand-950 text-white">
      <div className="container-page grid gap-14 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
        <Reveal>
          <span className="eyebrow text-violet-300">
            <Sparkles size={13} /> Learning, thoughtfully designed
          </span>
          <h2 className="section-title mt-5 max-w-lg">
            More than courses.
            <br />A system for progress.
          </h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/55">
            Every part of Ascend is designed to help you turn curiosity into capability—without
            losing momentum along the way.
          </p>
          <a
            href="#courses"
            className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-white"
          >
            See how learning works <ArrowRight size={16} />
          </a>
        </Reveal>
        <div className="relative">
          <div className="absolute left-5 top-5 h-full w-px bg-gradient-to-b from-violet-400 to-transparent" />
          <div className="grid gap-x-7 gap-y-2 sm:grid-cols-2">
            {items.map(([title, body, Icon], i) => (
              <Reveal key={title} delay={i * 0.05}>
                <div
                  className={`relative flex gap-4 border-white/10 py-6 ${i < 4 ? "border-b" : ""}`}
                >
                  <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[.07] text-violet-300">
                    <Icon size={19} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">{title}</h3>
                    <p className="mt-2 text-xs leading-6 text-white/50">{body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function InstructorsSection() {
  return (
    <section id="instructors" className="section-space">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Learn from experience</span>
          <h2 className="section-title mt-4 text-brand-950">Teachers who’ve done the work.</h2>
          <p className="mt-5 text-sm leading-7 text-muted">
            Practical guidance from experts who know what excellence looks like in the real world.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {instructors.map((person, i) => (
            <Reveal key={person.name} delay={i * 0.07}>
              <article className="group overflow-hidden rounded-2xl border border-line bg-white">
                <div className="relative overflow-hidden">
                  <img
                    src={person.image}
                    alt={person.name}
                    className="aspect-[4/3] w-full object-cover object-top grayscale-[15%] transition duration-500 group-hover:scale-[1.025] group-hover:grayscale-0"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950/70 to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-brand-900">
                    <Star size={11} fill="#F6B94B" className="text-amber-400" />
                    {person.rating} instructor rating
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[.14em] text-violet-600">
                    {person.specialty}
                  </p>
                  <h3 className="mt-2 text-lg font-extrabold text-brand-950">{person.name}</h3>
                  <p className="mt-3 text-xs leading-6 text-muted">{person.bio}</p>
                  <div className="mt-5 flex gap-5 border-t border-line pt-4 text-[11px] text-slate-500">
                    <span>
                      <strong className="text-brand-900">{person.students}</strong> students
                    </span>
                    <span>
                      <strong className="text-brand-900">{person.courses}</strong> courses
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const direction = (delta: number) =>
    setCurrent((current + delta + testimonials.length) % testimonials.length);
  return (
    <section className="section-space bg-white">
      <div className="container-page grid gap-10 lg:grid-cols-[.68fr_1.32fr] lg:items-center">
        <Reveal>
          <span className="eyebrow">Student stories</span>
          <h2 className="section-title mt-4 text-brand-950">
            Learning that changes what’s possible.
          </h2>
          <div className="mt-8 flex gap-2">
            <button
              onClick={() => direction(-1)}
              className="grid size-11 place-items-center rounded-full border border-line transition hover:border-violet-300 hover:text-violet-600"
              aria-label="Previous testimonial"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              onClick={() => direction(1)}
              className="grid size-11 place-items-center rounded-full bg-brand-900 text-white transition hover:bg-violet-600"
              aria-label="Next testimonial"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </Reveal>
        <div className="relative min-h-[330px] overflow-hidden rounded-[2rem] bg-[#f0eff9] p-7 sm:p-10">
          <div className="absolute right-0 top-0 size-48 rounded-full bg-violet-300/25 blur-3xl" />
          <AnimatePresence mode="wait">
            <motion.figure
              key={current}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={15} fill="#F6B94B" className="text-amber-400" />
                ))}
              </div>
              <blockquote className="mt-7 text-xl font-bold leading-9 tracking-[-.02em] text-brand-950 sm:text-2xl sm:leading-10">
                “{testimonials[current].quote}”
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-3">
                <img
                  src={testimonials[current].image}
                  alt=""
                  className="size-11 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-extrabold text-brand-900">
                    {testimonials[current].name}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">{testimonials[current].role}</p>
                </div>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          <div className="absolute bottom-7 right-8 flex gap-1.5">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === current ? "w-6 bg-violet-600" : "w-1.5 bg-slate-300"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section id="signup" className="bg-white pb-20 lg:pb-28">
      <div className="container-page">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-violet-600 px-6 py-14 text-center text-white shadow-[0_28px_80px_rgba(105,68,245,.25)] sm:px-12 sm:py-20">
          <div className="hero-grid absolute inset-0 opacity-20" />
          <div className="absolute -left-20 -top-20 size-64 rounded-full bg-blue-300/30 blur-3xl" />
          <div className="absolute -bottom-24 right-0 size-72 rounded-full bg-brand-950/30 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[.16em]">
              <Sparkles size={12} /> Your next chapter
            </span>
            <h2 className="section-title mx-auto mt-6 max-w-3xl">
              Start Building Your Future Today.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/75">
              Your next skill, opportunity, and career milestone starts with learning.
            </p>
            <a
              href="#courses"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-brand-900 transition hover:-translate-y-1 hover:shadow-xl"
            >
              Explore Courses <ArrowRight size={17} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
