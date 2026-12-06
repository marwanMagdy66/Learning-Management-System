import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  BookOpen,
  ChevronRight,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Presentation,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import { useAuth } from "@/context/AuthContext";

interface AdminDashboardLayoutProps {
  children: React.ReactNode;
}

export function AdminDashboardLayout({ children }: AdminDashboardLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    {
      label: "Overview",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      active: location.pathname === "/admin/dashboard",
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: Users,
      active: location.pathname === "/admin/users",
    },
    {
      label: "Courses",
      href: "/admin/courses",
      icon: BookOpen,
      active: location.pathname === "/admin/courses",
    },
  ];

  return (
    <div className="flex min-h-screen bg-canvas text-brand-950">
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
        <Brand />
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="grid size-10 place-items-center rounded-xl border border-line bg-white text-brand-900"
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-brand-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-line bg-white p-6 shadow-sm transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <Brand />
            <button
              onClick={() => setSidebarOpen(false)}
              className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden"
            >
              <X size={18} />
            </button>
          </div>

          {/* Admin Badge */}
          <div className="rounded-2xl border border-line bg-slate-50/70 p-4">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-xl bg-brand-900 text-sm font-extrabold text-white shadow-sm">
                <ShieldCheck size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-brand-950">
                  {user?.name || user?.email?.split("@")[0] || "Admin"}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="inline-block size-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                    Platform Admin
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Navigation */}
          <nav className="space-y-1.5">
            <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Platform Management
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
                    item.active
                      ? "bg-brand-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100/70 hover:text-brand-950"
                  }`}
                >
                  <Icon size={17} className={item.active ? "text-violet-300" : "text-slate-400"} />
                  <span className="flex-1">{item.label}</span>
                  {item.active && <ChevronRight size={14} className="text-white/60" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-2 border-t border-line pt-4">
          <Link
            to="/instructor/dashboard"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
          >
            <Presentation size={16} className="text-slate-400" />
            <span>Instructor Studio</span>
          </Link>
          <Link
            to="/student/dashboard"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
          >
            <GraduationCap size={16} className="text-slate-400" />
            <span>Student View</span>
          </Link>
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
          >
            <Compass size={16} className="text-slate-400" />
            <span>Public Home</span>
          </Link>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col pt-16 lg:pt-0">
        <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
