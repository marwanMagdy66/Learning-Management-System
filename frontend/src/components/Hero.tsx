import { ArrowRight, BookOpen, CheckCircle2, Play, Star, Users } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-canvas pb-20 pt-28 lg:min-h-[820px] lg:pb-24 lg:pt-32"
    >
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="absolute left-[-10%] top-24 size-[420px] rounded-full bg-sky-200/35 blur-[100px]" />
      <div className="container-page relative grid items-center gap-14 lg:grid-cols-[.94fr_1.06fr]">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-2 text-xs font-bold text-brand-900 shadow-sm backdrop-blur">
            <span className="grid size-5 place-items-center rounded-full bg-violet-600 text-white">
              <Play size={9} fill="currentColor" />
            </span>
            Learn with purpose. Build with confidence.
          </div>
          <h1 className="display-title max-w-2xl text-brand-950">
            Learn Skills That Move Your{" "}
            <span className="relative text-violet-600">
              Career Forward.
              <svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 320 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8C80 2 214 2 318 6"
                  stroke="#A993FF"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-8 max-w-xl text-base leading-8 text-muted lg:text-lg">
            Discover practical courses, learn from industry experts, and build the skills you need
            for your next opportunity.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#courses" className="btn-primary px-6 py-4">
              Explore Courses <ArrowRight size={17} />
            </a>
            <a href="#categories" className="btn-secondary px-6 py-4">
              <Play size={16} fill="currentColor" /> Start Learning
            </a>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-500">
            {["Learn at your pace", "Lifetime access", "Expert-led projects"].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-violet-500" />
                {item}
              </span>
            ))}
          </div>
        </motion.div>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.96, x: 28 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[610px]"
        >
          <div className="absolute -inset-5 rotate-2 rounded-[2.5rem] bg-gradient-to-br from-violet-300/60 to-blue-200/50" />
          <div className="relative overflow-hidden rounded-[2rem] border-[7px] border-white bg-white shadow-[0_30px_90px_rgba(25,24,74,.2)]">
            <img
              src="https://images.unsplash.com/photo-1758874573423-063d49bf2456?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
              alt="A software professional learning at her desk"
              className="aspect-[4/4.35] w-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-950/60 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-white/65">
                  Current lesson
                </p>
                <p className="mt-1 max-w-[240px] text-sm font-bold sm:text-base">
                  Building your first production API
                </p>
              </div>
              <button
                className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-brand-950 shadow-lg"
                aria-label="Play course preview"
              >
                <Play size={16} fill="currentColor" />
              </button>
            </div>
          </div>
          <motion.div
            animate={reduce ? {} : { y: [0, -7, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-3 top-[18%] rounded-2xl border border-line bg-white p-4 shadow-soft sm:-left-14"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-sky-soft text-blue-600">
                <BookOpen size={19} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Course progress
                </p>
                <p className="mt-1 text-sm font-extrabold text-brand-900">72% complete</p>
              </div>
            </div>
            <div className="mt-3 h-1.5 w-36 rounded-full bg-slate-100">
              <div className="h-full w-[72%] rounded-full bg-violet-600" />
            </div>
          </motion.div>
          <motion.div
            animate={reduce ? {} : { y: [0, 7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-6 right-2 rounded-2xl border border-line bg-white p-4 shadow-soft sm:-right-8"
          >
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {[
                  "1494790108377-be9c29b29330",
                  "1500648767791-00dcc994a43e",
                  "1544005313-94ddf0286df2",
                ].map((id) => (
                  <img
                    key={id}
                    src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=64&q=80`}
                    alt=""
                    className="size-8 rounded-full border-2 border-white object-cover"
                  />
                ))}
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-extrabold text-brand-900">
                  <Star size={12} fill="#F6B94B" className="text-amber-400" /> 4.9
                </p>
                <p className="text-[10px] text-slate-400">from 12k learners</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            animate={reduce ? {} : { rotate: [0, 6, 0] }}
            transition={{ duration: 6, repeat: Infinity }}
            className="absolute -right-4 top-9 grid size-12 place-items-center rounded-2xl bg-brand-900 text-white shadow-xl sm:-right-8"
          >
            <Users size={20} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
