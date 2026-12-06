import { useState } from "react";
import { ArrowRight, AtSign, Mail, MessageCircle, Rss, Video } from "lucide-react";
import { Brand } from "./Brand";

const columns = [
  { title: "Explore", links: ["Web Development", "Design", "Artificial Intelligence", "Business"] },
  { title: "Platform", links: ["Browse courses", "For teams", "Pricing", "Student stories"] },
  {
    title: "Instructors",
    links: ["Become an instructor", "Instructor handbook", "Teaching resources"],
  },
  { title: "Support", links: ["Help center", "Contact us", "Accessibility", "Privacy"] },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? "You’re on the list. Welcome!"
        : "Enter a valid email address.",
    );
  };
  return (
    <footer className="bg-brand-950 text-white">
      <div className="container-page py-16 lg:py-20">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-[1.25fr_2fr]">
          <div>
            <Brand light />
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
              Practical, expert-led education for people building what comes next.
            </p>
            <div className="mt-7 flex gap-2">
              {[MessageCircle, AtSign, Video, Rss].map((Icon, i) => (
                <a
                  key={i}
                  href="#social"
                  aria-label="Social media"
                  className="grid size-10 place-items-center rounded-lg border border-white/10 text-white/60 transition hover:border-violet-500 hover:text-white"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-bold">{column.title}</h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#home" className="text-xs text-white/55 transition hover:text-white">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-8 border-b border-white/10 py-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h3 className="font-bold">The useful newsletter for curious people.</h3>
            <p className="mt-1 text-sm text-white/50">
              Fresh courses, learning ideas, and career insights. Twice a month.
            </p>
          </div>
          <form onSubmit={submit} noValidate className="lg:justify-self-end">
            <div className="flex w-full max-w-md items-center rounded-xl bg-white p-1.5 lg:w-[430px]">
              <Mail className="ml-3 shrink-0 text-slate-400" size={18} />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                className="min-w-0 flex-1 px-3 py-2 text-sm text-ink outline-none"
              />
              <button
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-violet-600 text-white"
                aria-label="Subscribe"
              >
                <ArrowRight size={18} />
              </button>
            </div>
            {message && (
              <p
                className={`mt-2 text-xs ${message.startsWith("Enter") ? "text-red-300" : "text-emerald-300"}`}
                role="status"
              >
                {message}
              </p>
            )}
          </form>
        </div>
        <div className="flex flex-col gap-3 pt-8 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Ascend Learning, Inc. All rights reserved.</p>
          <p>Made for learners everywhere · hello@ascend.education</p>
        </div>
      </div>
    </footer>
  );
}
