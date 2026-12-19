import { useEffect, useState, useCallback } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  PlayCircle,
  TrendingUp,
  AlertCircle,
  Calendar,
  Layers,
  ArrowRight,
  GraduationCap,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { learningApi } from "../api/learning";
import { DashboardOverviewResponse, EnrolledCourseSummary } from "../types/learning";
import { ProgressBar } from "../components/learning/ProgressBar";
import { UserProfile } from "../types/electron";

interface DashboardViewProps {
  user: UserProfile;
  onNavigateToCourses: () => void;
  onOpenCourseDetails: (enrollmentId: string) => void;
  onOpenLesson: (enrollmentId: string, lessonId?: string) => void;
}

export function DashboardView({
  user,
  onNavigateToCourses,
  onOpenCourseDetails,
  onOpenLesson,
}: DashboardViewProps) {
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await learningApi.getDashboardOverview();
      setData(res);
    } catch (err: any) {
      console.error("[DashboardView] Error loading overview:", err);
      setError(err?.message || "Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading student dashboard metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 max-w-md mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Dashboard Offline</h3>
          <p className="text-xs text-slate-500 mt-1">{error}</p>
        </div>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const enrollments = data?.enrollments || [];
  const stats = data?.stats || {
    enrolledCoursesCount: 0,
    totalLessonsCount: 0,
    completedLessonsCount: 0,
    overallProgressPercent: 0,
  };

  // Find prioritized continue-learning course (most recent or with progress < 100)
  const activeCourses = enrollments.filter(
    (e) => e.status !== "COMPLETED" && e.progressPercent < 100
  );
  const spotlightCourse: EnrolledCourseSummary | undefined =
    activeCourses[0] || enrollments[0];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight sm:text-3xl">
            Welcome back, {user.firstName || user.name}!
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track your course progress, attend scheduled lectures, and complete curriculum modules.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium self-start sm:self-auto transition-colors disabled:opacity-50 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Primary KPI Stats Grid matching Web LMS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Enrolled Courses */}
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Enrolled Courses
            </span>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {stats.enrolledCoursesCount}
          </div>
          <p className="text-xs text-slate-500">Active academic programs</p>
        </div>

        {/* KPI 2: Completed Lessons */}
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Completed Lessons
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {stats.completedLessonsCount}
            <span className="text-xs text-slate-500 font-normal ml-1.5">
              / {stats.totalLessonsCount}
            </span>
          </div>
          <p className="text-xs text-slate-500">Curriculum milestones achieved</p>
        </div>

        {/* KPI 3: Overall Completion */}
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overall Progress
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 tracking-tight">
            {stats.overallProgressPercent}%
          </div>
          <ProgressBar progress={stats.overallProgressPercent} size="sm" />
        </div>

        {/* KPI 4: Academic Program */}
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Academic Role
            </span>
            <GraduationCap className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-base font-bold text-slate-900 uppercase tracking-wide truncate">
            {user.roleCode}
          </div>
          <p className="text-xs text-slate-500 truncate" title={user.email}>
            {user.email}
          </p>
        </div>
      </div>

      {/* Spotlight: Continue Learning Hero Card matching Web LMS */}
      {spotlightCourse ? (
        <section className="relative overflow-hidden rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white p-7 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                <Sparkles className="w-3 h-3" />
                <span>Continue Learning</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                {spotlightCourse.courseTitle}
              </h3>
              <p className="text-xs text-slate-600 flex items-center gap-1.5 flex-wrap">
                <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                <span>
                  {spotlightCourse.batchName
                    ? `Cohort: ${spotlightCourse.batchName}`
                    : "Self-Paced Course Curriculum"}
                </span>
                {spotlightCourse.lastAccessedLessonTitle && (
                  <span className="font-medium text-slate-800">
                    • Last Topic: &ldquo;{spotlightCourse.lastAccessedLessonTitle}&rdquo;
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
              <button
                onClick={() =>
                  onOpenLesson(
                    spotlightCourse.id,
                    spotlightCourse.lastAccessedLessonId || undefined
                  )
                }
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold tracking-wide shadow-sm transition-all"
              >
                <span>Resume Course</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenCourseDetails(spotlightCourse.id)}
                className="px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors shadow-xs"
              >
                Curriculum
              </button>
            </div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-emerald-100">
            <div className="flex justify-between text-xs text-slate-600">
              <span className="font-medium">Curriculum Progress</span>
              <span className="font-bold text-slate-900">
                {spotlightCourse.progressPercent}% ({spotlightCourse.completedLessons} of{" "}
                {spotlightCourse.totalLessons} lessons)
              </span>
            </div>
            <ProgressBar progress={spotlightCourse.progressPercent} size="md" />
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
            <Layers className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Active Enrollments Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You are not currently enrolled in any academic courses. Contact admissions or explore course offerings on the portal.
            </p>
          </div>
        </section>
      )}

      {/* Active Courses Section */}
      {enrollments.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">Your Enrolled Courses</h3>
            <button
              onClick={onNavigateToCourses}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
            >
              <span>View All ({enrollments.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {enrollments.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 font-mono text-[11px]">
                      {course.batchName || "Academic Track"}
                    </span>
                    {course.durationWeeks > 0 && (
                      <span className="flex items-center gap-1 text-slate-500">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {course.durationWeeks} wks
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                    {course.courseTitle}
                  </h4>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <ProgressBar progress={course.progressPercent} showLabel size="sm" />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenLesson(course.id, course.lastAccessedLessonId || undefined)}
                      className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold text-center transition-colors shadow-xs"
                    >
                      {course.progressPercent > 0 ? "Continue" : "Start"}
                    </button>
                    <button
                      onClick={() => onOpenCourseDetails(course.id)}
                      className="py-2 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
                    >
                      Curriculum
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Scheduled Lectures */}
      {data?.upcomingClasses && data.upcomingClasses.length > 0 && (
        <div className="space-y-4 pt-2">
          <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>Upcoming Scheduled Classes</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.upcomingClasses.slice(0, 4).map((cls) => (
              <div
                key={cls.id}
                className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <h5 className="text-xs font-bold text-slate-900">{cls.title}</h5>
                  <p className="text-[11px] text-slate-500">
                    Instructor: {cls.trainerName} • Batch: {cls.batchName}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium">
                    Scheduled: {new Date(cls.scheduledAt).toLocaleString()} ({cls.durationMin} min)
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                  {cls.mode}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
