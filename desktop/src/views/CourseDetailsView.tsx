import { useEffect, useState, useCallback } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  PlayCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { learningApi } from "../api/learning";
import { CoursePlayerResponse, CurriculumLesson } from "../types/learning";
import { ProgressBar } from "../components/learning/ProgressBar";
import { ModuleAccordion } from "../components/learning/ModuleAccordion";

interface CourseDetailsViewProps {
  enrollmentId: string;
  onBack: () => void;
  onOpenLesson: (enrollmentId: string, lessonId: string) => void;
}

export function CourseDetailsView({
  enrollmentId,
  onBack,
  onOpenLesson,
}: CourseDetailsViewProps) {
  const [data, setData] = useState<CoursePlayerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCourse = useCallback(async () => {
    try {
      setError(null);
      const res = await learningApi.getCoursePlayer(enrollmentId);
      setData(res);
    } catch (err: any) {
      console.error("[CourseDetailsView] Error loading curriculum:", err);
      setError(err?.message || "Failed to load course details and curriculum.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [enrollmentId]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCourse();
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading course curriculum outline...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 max-w-md mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Course Not Available</h3>
          <p className="text-xs text-slate-500 mt-1">
            {error || "Unable to access authorized course curriculum."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors"
          >
            Back to Courses
          </button>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { course, modules, stats, currentLesson, enrollment } = data;
  const isComplete = stats.progressPercent >= 100;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Courses</span>
        </button>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 text-xs transition-colors shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Course Overview Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/60 font-mono">
                {enrollment.batchName || "Official Curriculum"}
              </span>
              {isComplete && (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Completed
                </span>
              )}
            </div>

            <h1 className="text-2xl font-black text-slate-900 tracking-tight sm:text-3xl">
              {course.title}
            </h1>

            <p className="text-xs text-slate-500 leading-relaxed">
              Academic course syllabus with interactive lecture topics, video modules, hands-on assignments, and course handouts.
            </p>
          </div>

          <div className="shrink-0">
            <button
              onClick={() => onOpenLesson(enrollmentId, currentLesson.id)}
              className="flex items-center gap-2 px-6 py-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold tracking-wide shadow-sm transition-all"
            >
              <PlayCircle className="w-4 h-4" />
              <span>{stats.progressPercent > 0 ? "Resume Learning" : "Start Course"}</span>
            </button>
          </div>
        </div>

        {/* Progress Breakdown */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-medium">Overall Curriculum Completion</span>
            <span className="font-bold text-slate-900">
              {stats.progressPercent}% ({stats.completedLessons} of {stats.totalLessons} lessons completed)
            </span>
          </div>
          <ProgressBar progress={stats.progressPercent} size="md" />
        </div>
      </div>

      {/* Curriculum Outline Accordion */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <span>Course Curriculum ({modules.length} Modules)</span>
          </h3>
          <span className="text-xs text-slate-500">
            Select any lesson to open player
          </span>
        </div>

        <ModuleAccordion
          modules={modules}
          currentLessonId={currentLesson.id}
          onSelectLesson={(lesson: CurriculumLesson) =>
            onOpenLesson(enrollmentId, lesson.id)
          }
        />
      </div>
    </div>
  );
}
