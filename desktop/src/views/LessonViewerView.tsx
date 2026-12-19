import { useEffect, useState, useCallback } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Loader2,
  AlertCircle,
  BookOpen,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import { learningApi } from "../api/learning";
import { CoursePlayerResponse, CurriculumLesson } from "../types/learning";
import { VideoPlayer } from "../components/learning/VideoPlayer";
import { DocumentViewer } from "../components/learning/DocumentViewer";
import { RichTextContent } from "../components/learning/RichTextContent";
import { ModuleAccordion } from "../components/learning/ModuleAccordion";
import { ProgressBar } from "../components/learning/ProgressBar";

interface LessonViewerViewProps {
  enrollmentId: string;
  lessonId?: string;
  onBackToCourse: () => void;
  onNavigateToLesson: (enrollmentId: string, lessonId: string) => void;
}

export function LessonViewerView({
  enrollmentId,
  lessonId,
  onBackToCourse,
  onNavigateToLesson,
}: LessonViewerViewProps) {
  const [data, setData] = useState<CoursePlayerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchLesson = useCallback(async () => {
    try {
      setError(null);
      const res = await learningApi.getCoursePlayer(enrollmentId, lessonId);
      setData(res);
    } catch (err: any) {
      console.error("[LessonViewerView] Error loading lesson player:", err);
      setError(err?.message || "Failed to load lesson content.");
    } finally {
      setLoading(false);
    }
  }, [enrollmentId, lessonId]);

  useEffect(() => {
    fetchLesson();
  }, [fetchLesson]);

  const handleToggleComplete = async () => {
    if (!data?.currentLesson) return;
    const currentCompleted = data.currentLesson.isCompleted;
    const nextState = !currentCompleted;

    setToggling(true);
    try {
      const res = await learningApi.toggleLessonComplete(
        enrollmentId,
        data.currentLesson.id,
        nextState
      );

      // Optimistically update local player state
      setData((prev) => {
        if (!prev) return null;

        const updatedModules = prev.modules.map((m) => ({
          ...m,
          lessons: m.lessons.map((l) =>
            l.id === prev.currentLesson.id ? { ...l, isCompleted: nextState } : l
          ),
        }));

        return {
          ...prev,
          currentLesson: {
            ...prev.currentLesson,
            isCompleted: nextState,
          },
          modules: updatedModules,
          stats: {
            ...prev.stats,
            completedLessons: res.completedLessons,
            totalLessons: res.totalLessons,
            progressPercent: res.progressPercent,
          },
        };
      });
    } catch (err: any) {
      console.error("[LessonViewerView] Error toggling lesson completion:", err);
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading lesson content & media player...</p>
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
          <h3 className="text-base font-bold text-slate-900">Lesson Unavailable</h3>
          <p className="text-xs text-slate-500 mt-1">{error || "Unable to display lesson content."}</p>
        </div>
        <button
          onClick={onBackToCourse}
          className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors"
        >
          Return to Curriculum
        </button>
      </div>
    );
  }

  const { currentLesson, course, prevLesson, nextLesson, watermark, stats } = data;
  const content = currentLesson.contentDetails;

  const hasVideo =
    currentLesson.type === "VIDEO" ||
    Boolean(content?.videoUrl) ||
    Boolean(content?.bunnyVideoId);

  const hasDocument =
    currentLesson.type === "PDF" ||
    currentLesson.type === "DOCUMENT" ||
    Boolean(content?.hasResource);

  return (
    <div className="flex flex-col h-[calc(100vh-5.5rem)] -m-8 bg-slate-50/50">
      {/* Top Player Action Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center space-x-4 min-w-0">
          <button
            onClick={onBackToCourse}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Curriculum</span>
          </button>
          <span className="text-slate-300 hidden sm:inline">|</span>
          <div className="min-w-0">
            <h2 className="text-xs font-bold text-slate-900 truncate max-w-md">
              {currentLesson.title}
            </h2>
            <p className="text-[11px] text-slate-500 truncate">{course.title}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Mark Complete Action Button */}
          <button
            onClick={handleToggleComplete}
            disabled={toggling}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentLesson.isCompleted
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs"
            }`}
          >
            {toggling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : currentLesson.isCompleted ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Circle className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>{currentLesson.isCompleted ? "Completed" : "Mark Complete"}</span>
          </button>

          {/* Sidebar Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg bg-white text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors shadow-xs"
            title={sidebarOpen ? "Hide Curriculum Sidebar" : "Show Curriculum Sidebar"}
          >
            {sidebarOpen ? (
              <PanelRightClose className="w-4 h-4" />
            ) : (
              <PanelRightOpen className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Split Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Content Viewer Main Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {/* 1. Media Player (if Video) */}
          {hasVideo && (
            <VideoPlayer
              bunnyVideoId={content?.bunnyVideoId}
              videoUrl={content?.videoUrl}
              lessonTitle={currentLesson.title}
              watermark={watermark}
            />
          )}

          {/* 2. Document/Resource Downloader (if Document/PDF) */}
          {hasDocument && (
            <DocumentViewer
              enrollmentId={enrollmentId}
              lessonId={currentLesson.id}
              fileName={content?.fileName}
              fileSizeBytes={content?.fileSizeBytes}
              mimeType={content?.mimeType}
            />
          )}

          {/* 3. Rich Text Content (Summary, Notes, Topics) */}
          <RichTextContent
            title={currentLesson.title}
            summary={currentLesson.summary}
            bodyHtml={content?.bodyHtml}
            bodyText={content?.bodyText}
            topics={currentLesson.topics}
          />

          {/* Bottom Prev / Next Navigation Bar */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
            {prevLesson ? (
              <button
                onClick={() => onNavigateToLesson(enrollmentId, prevLesson.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="truncate max-w-xs">{prevLesson.title}</span>
              </button>
            ) : (
              <div />
            )}

            {nextLesson && (
              <button
                onClick={() => onNavigateToLesson(enrollmentId, nextLesson.id)}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <span className="truncate max-w-xs">{nextLesson.title}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Curriculum Outline Sidebar */}
        {sidebarOpen && (
          <aside className="w-80 border-l border-slate-200 bg-white overflow-y-auto flex flex-col shrink-0 shadow-sm">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  Course Content
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  {stats.progressPercent}%
                </span>
              </div>
              <ProgressBar progress={stats.progressPercent} size="sm" />
            </div>

            <div className="p-3 flex-1 overflow-y-auto">
              <ModuleAccordion
                modules={data.modules}
                currentLessonId={currentLesson.id}
                onSelectLesson={(l: CurriculumLesson) =>
                  onNavigateToLesson(enrollmentId, l.id)
                }
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
