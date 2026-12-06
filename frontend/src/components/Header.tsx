import { useEffect, useState } from "react";
import { LogOut, Menu, Search, User, X, LayoutDashboard } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router";
import { Brand } from "./Brand";
import { useAuth } from "@/context/AuthContext";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const reduce = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(`/courses${searchTerm.trim() ? `?q=${encodeURIComponent(searchTerm.trim())}` : ""}`);
    setSearchOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Determine role-based dashboard link
  const getDashboardPath = () => {
    if (!user) return "/login";
    if (user.role === "ADMIN") return "/admin/dashboard";
    if (user.role === "INSTRUCTOR") return "/instructor/dashboard";
    return "/student/dashboard";
  };

  const links = [
    ["Home", "/"],
    ["Explore Courses", "/courses"],
    ["Categories", "/#categories"],
    ["Become an Instructor", "/#instructors"],
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-line/80 bg-canvas/90 py-2 shadow-[0_8px_30px_rgba(20,20,54,.05)] backdrop-blur-xl"
            : "bg-transparent py-4"
        }`}
      >
        <div className="container-page flex h-14 items-center justify-between gap-4">
          <Brand />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {links.map(([label, href]) => (
              <Link
                key={label}
                to={href}
                className={`rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors hover:bg-white hover:text-violet-600 ${
                  (href === "/" && location.pathname === "/") ||
                  (href === "/courses" && location.pathname.startsWith("/courses"))
                    ? "bg-white text-violet-600"
                    : "text-slate-600"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <button
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-xl text-slate-600 transition hover:bg-white hover:text-violet-600"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-brand-900 transition hover:border-violet-200 hover:text-violet-600"
                >
                  <LayoutDashboard size={14} className="text-violet-600" />
                  <span>Dashboard</span>
                  <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-violet-700">
                    {user.role}
                  </span>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                  className="grid size-9 place-items-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  title="Sign out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-bold text-brand-900 transition hover:text-violet-600"
                >
                  Log in
                </Link>
                <Link to="/register" className="btn-primary min-h-10 px-4 py-2">
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="grid size-11 place-items-center rounded-xl border border-line bg-white text-brand-900 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={reduce ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-line bg-canvas md:hidden"
            >
              <nav className="container-page flex flex-col gap-1 py-4">
                {links.map(([label, href]) => (
                  <Link
                    key={label}
                    to={href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-bold hover:bg-white"
                  >
                    {label}
                  </Link>
                ))}
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-bold hover:bg-white"
                >
                  <Search size={17} /> Search
                </button>

                <div className="mt-2 border-t border-line/60 pt-3">
                  {isAuthenticated && user ? (
                    <div className="space-y-2">
                      <Link
                        to={getDashboardPath()}
                        onClick={() => setMenuOpen(false)}
                        className="btn-primary flex w-full items-center justify-center gap-2"
                      >
                        <LayoutDashboard size={15} /> Dashboard ({user.role})
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setMenuOpen(false);
                          navigate("/");
                        }}
                        className="btn-secondary w-full text-rose-600 hover:bg-rose-50"
                      >
                        Sign out
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to="/login"
                        onClick={() => setMenuOpen(false)}
                        className="btn-secondary"
                      >
                        Log in
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMenuOpen(false)}
                        className="btn-primary"
                      >
                        Sign up
                      </Link>
                    </div>
                  )}
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] grid place-items-start bg-brand-950/55 px-4 pt-24 backdrop-blur-sm"
            onMouseDown={(e) => e.currentTarget === e.target && setSearchOpen(false)}
          >
            <motion.div
              initial={reduce ? false : { y: -18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-3 shadow-2xl"
            >
              <form onSubmit={submitSearch} className="flex items-center gap-3">
                <Search className="ml-3 text-slate-400" size={20} />
                <input
                  autoFocus
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  aria-label="Search courses"
                  placeholder="What would you like to learn?"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
                />
                <button className="btn-primary min-h-10 px-4 py-2">Search</button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="grid size-10 place-items-center rounded-lg hover:bg-slate-100"
                  aria-label="Close search"
                >
                  <X size={19} />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
