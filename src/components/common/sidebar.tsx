"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Calendar,
  IndianRupee,
  FileCheck2,
  Award,
  Briefcase,
  Users,
  Settings,
  ClipboardCheck,
  FileEdit,
  PhoneCall,
  UserPlus,
  BarChart3,
  BookMarked,
  ShoppingCart,
  FileText,
  Clock,
  CreditCard,
  Share2,
  Building2,
  ExternalLink,
  Globe,
  CheckSquare,
  MessageSquare,
  Video,
  Youtube,
  Activity,
  ShieldCheck,
  Mail,
  Terminal,
  Database,
} from "lucide-react";
import { UserRoleCode } from "@prisma/client";
import { DPGU_CONFIG, DDU_CONFIG } from "@/config/university.config";
import { api } from "@/lib/trpc/react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  external?: boolean;
}

interface SidebarProps {
  roleCode: UserRoleCode;
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ roleCode, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const { data: isUniversityEnrolled } = api.learning.isUniversityEnrolled.useQuery(undefined, {
    enabled: roleCode === "STUDENT",
  });

  const getNavItems = (): NavItem[] => {
    switch (roleCode) {
      case "STUDENT":
        return [
          { title: "Dashboard", href: "/student/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
          { title: "Live Classes", href: "/student/live-classes", icon: <Video className="h-4 w-4" />, badge: "Live" },
          { title: "My Courses", href: "/student/courses", icon: <BookOpen className="h-4 w-4" /> },
          { title: "Virtual Practical Labs", href: "/student/virtual-labs", icon: <Terminal className="h-4 w-4" />, badge: "Labs" },
          { title: "Student ID Card", href: "/student/id-card", icon: <CreditCard className="h-4 w-4" /> },
          ...(isUniversityEnrolled
            ? [
                {
                  title: "University Portal",
                  href: DPGU_CONFIG.portals.studentPortalUrl,
                  icon: <GraduationCap className="h-4 w-4" />,
                  external: true,
                  badge: "DPGU",
                },
              ]
            : []),
          { title: "Marketplace", href: "/student/marketplace", icon: <ShoppingCart className="h-4 w-4" /> },
          { title: "Assignments", href: "/student/assignments", icon: <FileText className="h-4 w-4" /> },
          { title: "Exams & Quizzes", href: "/student/exams", icon: <ClipboardCheck className="h-4 w-4" /> },
          { title: "Marksheets", href: "/student/marksheets", icon: <FileCheck2 className="h-4 w-4" /> },
          { title: "Certificates", href: "/student/certificates", icon: <Award className="h-4 w-4" /> },
          {
            title: "DDU USA Verification",
            href: DDU_CONFIG.portals.verificationUrl,
            icon: <Globe className="h-4 w-4" />,
            external: true,
            badge: "USA",
          },
          {
            title: "DDU Partner Verification",
            href: DDU_CONFIG.portals.partnerVerificationUrl,
            icon: <ShieldCheck className="h-4 w-4" />,
            external: true,
            badge: "USA",
          },
          { title: "Fees & Breakdown", href: "/student/fees", icon: <IndianRupee className="h-4 w-4" /> },
          { title: "Payment History", href: "/student/payments", icon: <CreditCard className="h-4 w-4" /> },
          { title: "Career & Placement", href: "/student/placements", icon: <Briefcase className="h-4 w-4" /> },
          { title: "Mock Interviews", href: "/student/interviews", icon: <Award className="h-4 w-4" /> },
        ];
      case "TRAINER":
        return [
          { title: "Performance Dashboard", href: "/trainer/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
          { title: "Live Classroom Studio", href: "/trainer/classes", icon: <Video className="h-4 w-4" />, badge: "Studio" },
          { title: "Batches List", href: "/trainer/batches", icon: <Users className="h-4 w-4" /> },
          { title: "Attendance & Register", href: "/trainer/attendance", icon: <ClipboardCheck className="h-4 w-4" /> },
          { title: "Course Topics & CMS", href: "/trainer/courses", icon: <BookOpen className="h-4 w-4" /> },
          { title: "Virtual Labs Review", href: "/admin/virtual-labs", icon: <Terminal className="h-4 w-4" />, badge: "Labs" },
          { title: "Mock Interviews", href: "/trainer/interviews", icon: <Award className="h-4 w-4" /> },
        ];
      case "TELECALLER":
        return [
          { title: "Telecalling Desk", href: "/telecaller/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
          { title: "SLG Call Intelligence", href: "/admin/slg-call-intelligence", icon: <PhoneCall className="h-4 w-4 text-emerald-500" />, badge: "AI" },
          { title: "Callyzer Calling Report", href: "/admin/callyzer", icon: <PhoneCall className="h-4 w-4" />, badge: "App" },
          { title: "AI Calling & Bulk Import", href: "/counselor/bulk-calling", icon: <PhoneCall className="h-4 w-4" /> },
          { title: "Inbound Leads", href: "/counselor/leads", icon: <Users className="h-4 w-4" /> },
          { title: "Daily Follow-ups", href: "/counselor/follow-ups", icon: <PhoneCall className="h-4 w-4" /> },
          { title: "Daily Reports", href: "/admin/daily-reports", icon: <FileText className="h-4 w-4" /> },
          { title: "Communications & Alerts", href: "/admin/communications", icon: <Mail className="h-4 w-4" />, badge: "Alerts" },
          { title: "DDU Global Portal", href: DDU_CONFIG.portals.mainWebsiteUrl, icon: <Globe className="h-4 w-4" />, external: true, badge: "USA" },
          { title: "Meta Ads & Ingestion", href: "/counselor/marketing", icon: <Share2 className="h-4 w-4" /> },
        ];
      case "COUNSELOR":
        return [
          { title: "Dashboard", href: "/counselor/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
          { title: "SLG Call Intelligence", href: "/admin/slg-call-intelligence", icon: <PhoneCall className="h-4 w-4 text-emerald-500" />, badge: "AI" },
          { title: "Callyzer Calling Report", href: "/admin/callyzer", icon: <PhoneCall className="h-4 w-4" />, badge: "App" },
          { title: "AI Calling & Bulk Import", href: "/counselor/bulk-calling", icon: <PhoneCall className="h-4 w-4" /> },
          { title: "Lead Pipeline", href: "/counselor/leads", icon: <Users className="h-4 w-4" /> },
          { title: "Service Enquiries", href: "/counselor/services", icon: <Briefcase className="h-4 w-4" /> },
          { title: "Events & Programs", href: "/admin/events", icon: <Calendar className="h-4 w-4" />, badge: "Events" },
          { title: "Daily Follow-ups", href: "/counselor/follow-ups", icon: <PhoneCall className="h-4 w-4" /> },
          { title: "Daily Reports", href: "/admin/daily-reports", icon: <FileText className="h-4 w-4" /> },
          { title: "Communications & Alerts", href: "/admin/communications", icon: <Mail className="h-4 w-4" />, badge: "Alerts" },
          { title: "Admissions Desk", href: "/counselor/admissions", icon: <UserPlus className="h-4 w-4" /> },
          { title: "Fee Collection", href: "/counselor/fees", icon: <IndianRupee className="h-4 w-4" /> },
          { title: "DPGU Partner Portal", href: DPGU_CONFIG.portals.consultantPortalUrl, icon: <Building2 className="h-4 w-4" />, external: true, badge: "DPGU" },
          { title: "DDU Global Portal", href: DDU_CONFIG.portals.mainWebsiteUrl, icon: <Globe className="h-4 w-4" />, external: true, badge: "USA" },
          { title: "Ads & Webhooks Feed", href: "/counselor/marketing", icon: <Share2 className="h-4 w-4" /> },
        ];
      case "INSTITUTION_ADMIN":
      case "INSTITUTION_OFFICER":
        return [
          { title: "Institutional Dashboard", href: "/institution/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
          { title: "Student Roster", href: "/institution/dashboard?tab=students", icon: <Users className="h-4 w-4" /> },
          { title: "Add New Student", href: "/institution/dashboard?tab=add-student", icon: <UserPlus className="h-4 w-4" /> },
          { title: "Bulk Student Import", href: "/institution/dashboard?tab=import", icon: <FileText className="h-4 w-4" /> },
          { title: "Placement Drives", href: "/institution/dashboard?tab=drives", icon: <Briefcase className="h-4 w-4" /> },
          { title: "Job Fairs & Events", href: "/institution/dashboard?tab=jobfairs", icon: <Calendar className="h-4 w-4" /> },
          { title: "Reports & Exports", href: "/institution/dashboard?tab=reports", icon: <BarChart3 className="h-4 w-4" /> },
        ];
      case "RECRUITER":
        return [
          { title: "Recruiter Command", href: "/admin/recruiters", icon: <LayoutDashboard className="h-4 w-4" /> },
          { title: "Company Profile", href: "/admin/recruiters?tab=companies", icon: <Building2 className="h-4 w-4" /> },
          { title: "Job Openings", href: "/admin/recruiters?tab=openings", icon: <Briefcase className="h-4 w-4" /> },
          { title: "Candidate Matchmaker", href: "/admin/recruiters?tab=candidates", icon: <Users className="h-4 w-4" /> },
          { title: "Bulk Hiring Drives", href: "/admin/recruiters?tab=drives", icon: <Calendar className="h-4 w-4" /> },
        ];
      default: // SUPER_ADMIN, DIRECTOR, ADMIN, MANAGER, HR, ACCOUNTANT, PLACEMENT_OFFICER
        return [
          { title: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
          ...(["SUPER_ADMIN", "DIRECTOR", "ADMIN", "MANAGER", "PLACEMENT_OFFICER", "HR"].includes(roleCode)
            ? [
                {
                  title: "Live Operations & Audit",
                  href: "/admin/operations",
                  icon: <Activity className="h-4 w-4 text-emerald-500" />,
                  badge: "Live",
                },
              ]
            : []),
          ...(["SUPER_ADMIN", "ADMIN", "DIRECTOR"].includes(roleCode)
            ? [
                {
                  title: "AI Command Center",
                  href: "/admin/ai-command",
                  icon: <BarChart3 className="h-4 w-4" />,
                  badge: "AI",
                },
                {
                  title: "Omnichannel Inbox",
                  href: "/admin/inbox",
                  icon: <PhoneCall className="h-4 w-4" />,
                  badge: "Live",
                },
                {
                  title: "AI Knowledge Center",
                  href: "/admin/ai-knowledge",
                  icon: <BookOpen className="h-4 w-4" />,
                },
                {
                  title: "Services",
                  href: "/admin/services",
                  icon: <Briefcase className="h-4 w-4" />,
                },
              ]
            : []),
          { title: "AI Calling & Bulk Import", href: "/admin/bulk-calling", icon: <PhoneCall className="h-4 w-4" /> },
          { title: "CRM Inbound Leads", href: "/admin/leads", icon: <PhoneCall className="h-4 w-4" /> },
          { title: "Enterprise Data Hub", href: "/admin/data-hub", icon: <Database className="h-4 w-4" /> },
          { title: "Franchise Management", href: "/admin/franchise", icon: <Building2 className="h-4 w-4" />,
          },
          { title: "Institutional Analytics", href: "/admin/analytics", icon: <BarChart3 className="h-4 w-4" /> },
          { title: "Admissions Desk", href: "/admin/admissions", icon: <GraduationCap className="h-4 w-4" /> },
          ...(roleCode === "SUPER_ADMIN"
            ? [
                {
                  title: "DPGU Partner Portal",
                  href: DPGU_CONFIG.portals.consultantPortalUrl,
                  icon: <Building2 className="h-4 w-4" />,
                  external: true,
                  badge: "DPGU",
                },
                {
                  title: "DDU Skill Admin (USA)",
                  href: DDU_CONFIG.portals.adminDashboardUrl,
                  icon: <Globe className="h-4 w-4" />,
                  external: true,
                  badge: "USA",
                },
              ]
            : ["ADMIN", "DIRECTOR"].includes(roleCode)
            ? [
                {
                  title: "DDU Skill Admin (USA)",
                  href: DDU_CONFIG.portals.adminDashboardUrl,
                  icon: <Globe className="h-4 w-4" />,
                  external: true,
                  badge: "USA",
                },
              ]
            : []),
          { title: "Student Management", href: "/admin/students", icon: <UserPlus className="h-4 w-4" /> },
          { title: "Course Catalog", href: "/admin/courses", icon: <BookMarked className="h-4 w-4" /> },
          { title: "Academic Content CMS", href: "/admin/academic-content", icon: <BookOpen className="h-4 w-4" />, badge: "CMS" },
          { title: "Virtual Practical Labs", href: "/admin/virtual-labs", icon: <Terminal className="h-4 w-4" />, badge: "Labs" },
          { title: "Events & Workshops", href: "/admin/events", icon: <Calendar className="h-4 w-4" />, badge: "Events" },
          { title: "Batches & Cohorts", href: "/admin/batches", icon: <Calendar className="h-4 w-4" /> },
          { title: "Attendance Oversight", href: "/admin/attendance", icon: <ClipboardCheck className="h-4 w-4" /> },
          { title: "Accounts & Finance", href: "/admin/finance", icon: <IndianRupee className="h-4 w-4" />, badge: "ERP" },
          { title: "Verification & KYC", href: "/admin/verification", icon: <ShieldCheck className="h-4 w-4" />, badge: "KYC" },
          { title: "Exams & Results", href: "/admin/exams", icon: <FileCheck2 className="h-4 w-4" /> },
          { title: "Certificates", href: "/admin/certificates", icon: <Award className="h-4 w-4" /> },
          { title: "Placements", href: "/admin/placements", icon: <Briefcase className="h-4 w-4" /> },
          { title: "WhatsApp Hiring", href: "/admin/placements?tab=whatsapp-hiring", icon: <MessageSquare className="h-4 w-4" />, badge: "AI" },
          ...(["SUPER_ADMIN", "DIRECTOR", "ADMIN", "MANAGER", "HR", "PLACEMENT_OFFICER"].includes(roleCode)
            ? [
                { title: "Campus & Universities", href: "/admin/campus-partnerships", icon: <Building2 className="h-4 w-4" />, badge: "Partners" },
                { title: "Recruiters & Hiring", href: "/admin/recruiters", icon: <Briefcase className="h-4 w-4" />, badge: "Corporate" },
              ]
            : []),
          { title: "Staff & HRMS", href: "/admin/staff", icon: <Users className="h-4 w-4" /> },
          { title: "SLG Call Intelligence", href: "/admin/slg-call-intelligence", icon: <PhoneCall className="h-4 w-4 text-emerald-500" />, badge: "SaaS" },
          { title: "Callyzer Live Tracking", href: "/admin/callyzer", icon: <PhoneCall className="h-4 w-4" />, badge: "Live" },
          { title: "User Management", href: "/admin/users", icon: <Users className="h-4 w-4" /> },
          { title: "Work Planner", href: "/admin/work-planner", icon: <CheckSquare className="h-4 w-4" />, badge: "AI" },
          { title: "Daily Reports", href: "/admin/daily-reports", icon: <FileText className="h-4 w-4" /> },
          { title: "Communications & Alerts", href: "/admin/communications", icon: <Mail className="h-4 w-4" />, badge: "Alerts" },
          { title: "YouTube Auto-Publishing", href: "/admin/youtube", icon: <Youtube className="h-4 w-4" />, badge: "API" },
          { title: "Integrations Hub", href: "/admin/integrations", icon: <Share2 className="h-4 w-4" /> },
          { title: "Settings & RBAC", href: "/admin/settings", icon: <Settings className="h-4 w-4" /> },
        ];
    }
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white pt-16 transition-transform duration-200 ease-in-out lg:static lg:z-0 lg:pt-0",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
          <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Navigation Menu
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              if (item.external) {
                return (
                  <a
                    key={item.href + item.title}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 hover:text-amber-900 transition-colors border border-amber-200/50 my-1 bg-amber-50/40"
                  >
                    <span className="text-amber-600">{item.icon}</span>
                    <span className="flex-1 font-semibold">{item.title}</span>
                    {item.badge && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        {item.badge}
                      </span>
                    )}
                    <ExternalLink className="h-3 w-3 text-amber-500 ml-1" />
                  </a>
                );
              }

              const isActive = pathname
                ? pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`))
                : false;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-emerald-50 text-emerald-700 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <span className={cn(isActive ? "text-emerald-600" : "text-slate-400")}>
                    {item.icon}
                  </span>
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            <p className="font-black tracking-tight text-xs flex items-center gap-1 select-none">
              <span className="text-[#16a34a]">SOFT</span>
              <span className="text-[#0284c7]">LAB</span>
              <span className="text-[#0284c7] font-black tracking-widest text-[9px]">GLOBAL</span>
            </p>
            <p className="mt-0.5">Civil Lines, Prayagraj - 211011</p>
            <p className="mt-0.5 font-mono text-[10px]">v0.1.0 • Day 1 Foundation</p>
          </div>
        </div>
      </aside>
    </>
  );
}
