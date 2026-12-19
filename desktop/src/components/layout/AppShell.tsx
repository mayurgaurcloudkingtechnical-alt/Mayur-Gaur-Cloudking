import { ReactNode } from "react";
import {
  LayoutDashboard,
  BookOpen,
  FileQuestion,
  User,
  LogOut,
  ShieldCheck,
  Monitor,
} from "lucide-react";
import { UserProfile } from "../../types/electron";
import { SoftlabLogo } from "../common/SoftlabLogo";

export type NavView =
  | "DASHBOARD"
  | "COURSES"
  | "COURSE_DETAILS"
  | "LESSON_VIEWER"
  | "EXAMS"
  | "EXAM_RUNNER"
  | "PROFILE";

interface AppShellProps {
  user: UserProfile;
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AppShell({
  user,
  currentView,
  onNavigate,
  onLogout,
  children,
}: AppShellProps) {
  const isSelected = (view: NavView) => {
    if (view === "COURSES") {
      return (
        currentView === "COURSES" ||
        currentView === "COURSE_DETAILS" ||
        currentView === "LESSON_VIEWER"
      );
    }
    if (view === "EXAMS") {
      return currentView === "EXAMS" || currentView === "EXAM_RUNNER";
    }
    return currentView === view;
  };

  const getBreadcrumbTitle = () => {
    switch (currentView) {
      case "DASHBOARD":
        return "Student Dashboard";
      case "COURSES":
        return "My Enrolled Courses";
      case "COURSE_DETAILS":
        return "Course Curriculum";
      case "LESSON_VIEWER":
        return "Interactive Course Player";
      case "EXAMS":
        return "Exams & Quizzes";
      case "EXAM_RUNNER":
        return "Examination In Progress";
      case "PROFILE":
        return "Academic Profile";
      default:
        return "Learning Portal";
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      {/* 1. Left Desktop Navigation Sidebar matching Web LMS */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 shadow-sm">
        <div className="p-5 space-y-6">
          {/* Official SoftLab Global Brand Logo */}
          <div className="pt-1 pb-2">
            <SoftlabLogo size="md" variant="light" showTagline={true} />
          </div>

          <div className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Student Navigation
          </div>

          {/* Navigation Links with Web LMS emerald active states */}
          <nav className="space-y-1">
            <button
              onClick={() => onNavigate("DASHBOARD")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isSelected("DASHBOARD")
                  ? "bg-emerald-50 text-emerald-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <LayoutDashboard
                className={`h-4 w-4 ${
                  isSelected("DASHBOARD") ? "text-emerald-600" : "text-slate-400"
                }`}
              />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => onNavigate("COURSES")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isSelected("COURSES")
                  ? "bg-emerald-50 text-emerald-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <BookOpen
                className={`h-4 w-4 ${
                  isSelected("COURSES") ? "text-emerald-600" : "text-slate-400"
                }`}
              />
              <span>My Courses</span>
            </button>

            <button
              onClick={() => onNavigate("EXAMS")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isSelected("EXAMS")
                  ? "bg-emerald-50 text-emerald-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <FileQuestion
                className={`h-4 w-4 ${
                  isSelected("EXAMS") ? "text-emerald-600" : "text-slate-400"
                }`}
              />
              <span>Exams & Quizzes</span>
            </button>

            <button
              onClick={() => onNavigate("PROFILE")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isSelected("PROFILE")
                  ? "bg-emerald-50 text-emerald-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <User
                className={`h-4 w-4 ${
                  isSelected("PROFILE") ? "text-emerald-600" : "text-slate-400"
                }`}
              />
              <span>Academic Profile</span>
            </button>
          </nav>
        </div>

        {/* User Card & Prayagraj Campus Footer */}
        <div className="border-t border-slate-200 p-4 space-y-3 bg-white">
          <div className="flex items-center space-x-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
              {user.firstName ? user.firstName[0] : user.name[0]}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50/80 p-2.5 text-[11px] text-slate-500 border border-slate-100">
            <p className="font-bold text-slate-700">Prayagraj Campus</p>
            <p className="text-[10px] text-slate-400">Civil Lines • M.G. Marg</p>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 border border-slate-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Content Canvas */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/50">
        {/* Top Header matching Web LMS Navbar */}
        <header className="h-16 border-b border-slate-200 bg-white/95 px-8 flex items-center justify-between shrink-0 backdrop-blur z-10 shadow-xs">
          <div className="flex items-center space-x-3 text-xs">
            <span className="font-bold text-slate-900 text-sm">
              {getBreadcrumbTitle()}
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 text-[11px]">
              Student Portal
            </span>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>DPAPI Encrypted</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-medium text-[11px]">
              <Monitor className="w-3.5 h-3.5 text-slate-500" />
              <span>WINDOWS</span>
            </div>
          </div>
        </header>

        {/* View Viewport */}
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  );
}
