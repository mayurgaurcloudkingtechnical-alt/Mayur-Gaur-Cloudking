import { useEffect, useState, useCallback } from "react";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Search,
  Filter,
  RefreshCw,
} from "lucide-react";
import { learningApi } from "../api/learning";
import { EnrolledCourseSummary } from "../types/learning";
import { ProgressBar } from "../components/learning/ProgressBar";

type CourseFilter = "ALL" | "IN_PROGRESS" | "COMPLETED";

interface MyCoursesViewProps {
  onOpenCourseDetails: (enrollmentId: string) => void;
  onOpenLesson: (enrollmentId: string, lessonId?: string) => void;
}

export function MyCoursesView({
  onOpenCourseDetails,
  onOpenLesson,
}: MyCoursesViewProps) {
  const [courses, setCourses] = useState<EnrolledCourseSummary[]>([]);
  const [filter, setFilter] = useState<CourseFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    try {
      setError(null);
      const res = await learningApi.getEnrolledCourses();
      setCourses(res);
    } catch (err: any) {
      console.error("[MyCoursesView] Error loading courses:", err);
      setError(err?.message || "Failed to load enrolled courses.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCourses();
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading your enrolled courses...</p>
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
          <h3 className="text-base font-bold text-slate-900">Course Explorer Error</h3>
          <p className="text-xs text-slate-500 mt-1">{error}</p>
        </div>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Filter & Search Logic
  const filteredCourses = courses.filter((c) => {
    // Filter status
    if (filter === "IN_PROGRESS") {
      if (c.progressPercent >= 100 || c.status === "COMPLETED") return false;
    }
    if (filter === "COMPLETED") {
      if (c.progressPercent < 100 && c.status !== "COMPLETED") return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = c.courseTitle.toLowerCase().includes(q);
      const matchBatch = c.batchName?.toLowerCase().includes(q);
      return matchTitle || matchBatch;
    }

    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header with Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight sm:text-3xl">
            My Enrolled Courses
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Access curriculum modules, lectures, and assignments for your registered programs.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium self-start sm:self-auto transition-colors disabled:opacity-50 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center p-1 rounded-xl bg-white border border-slate-200 self-start shadow-xs">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === "ALL"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            All Courses ({courses.length})
          </button>
          <button
            onClick={() => setFilter("IN_PROGRESS")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === "IN_PROGRESS"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            In Progress ({courses.filter((c) => c.progressPercent < 100 && c.status !== "COMPLETED").length})
          </button>
          <button
            onClick={() => setFilter("COMPLETED")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === "COMPLETED"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            Completed ({courses.filter((c) => c.progressPercent >= 100 || c.status === "COMPLETED").length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses..."
            className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors shadow-xs"
          />
        </div>
      </div>

      {/* Courses Cards Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const isComplete =
              course.progressPercent >= 100 || course.status === "COMPLETED";

            return (
              <div
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-mono">
                      {course.batchName || "Academic Track"}
                    </span>
                    {isComplete ? (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Completed
                      </span>
                    ) : course.durationWeeks > 0 ? (
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {course.durationWeeks} weeks
                      </span>
                    ) : null}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                    {course.courseTitle}
                  </h3>

                  {course.lastAccessedLessonTitle && (
                    <p className="text-xs text-slate-500 line-clamp-1">
                      Recent: &ldquo;{course.lastAccessedLessonTitle}&rdquo;
                    </p>
                  )}
                </div>

                <div className="space-y-4 pt-3 border-t border-slate-100">
                  <ProgressBar progress={course.progressPercent} showLabel size="sm" />

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        onOpenLesson(course.id, course.lastAccessedLessonId || undefined)
                      }
                      className="flex-1 py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>{course.progressPercent > 0 ? "Continue" : "Start"}</span>
                    </button>

                    <button
                      onClick={() => onOpenCourseDetails(course.id)}
                      className="py-2.5 px-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
                    >
                      Curriculum
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto">
            <Filter className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-900">No Matching Courses Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery
                ? `No courses matching "${searchQuery}". Clear your search or change the filter.`
                : "No courses found under this category filter."}
            </p>
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 hover:bg-emerald-100 transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>
      )}
    </div>
  );
}
