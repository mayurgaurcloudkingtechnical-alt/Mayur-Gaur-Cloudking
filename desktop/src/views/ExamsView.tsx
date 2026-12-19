import { useEffect, useState, useCallback } from "react";
import {
  FileQuestion,
  Clock,
  AlertCircle,
  PlayCircle,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { quizApi } from "../api/quiz";
import { StudentExamSummary } from "../types/quiz";

type ExamFilter = "ALL" | "AVAILABLE" | "PASSED" | "ATTEMPTED";

interface ExamsViewProps {
  onStartExam: (examId: string) => void;
}

export function ExamsView({ onStartExam }: ExamsViewProps) {
  const [exams, setExams] = useState<StudentExamSummary[]>([]);
  const [filter, setFilter] = useState<ExamFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExams = useCallback(async () => {
    try {
      setError(null);
      const res = await quizApi.listStudentExams();
      setExams(res);
    } catch (err: any) {
      console.error("[ExamsView] Error fetching student exams:", err);
      setError(err?.message || "Failed to load examination catalog.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchExams();
  };

  const filteredExams = exams.filter((exam) => {
    const matchesSearch =
      exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exam.course?.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exam.module?.title || "").toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === "AVAILABLE") return exam.canAttempt;
    if (filter === "PASSED") return exam.latestAttempt?.isPassed === true;
    if (filter === "ATTEMPTED") return (exam.userAttemptCount || 0) > 0;
    return true;
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading assessments and quizzes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Examinations & Quizzes</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {exams.length} Total
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Access curriculum evaluations, module knowledge checks, and final examinations.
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

      {/* 2. Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center p-1 rounded-xl bg-white border border-slate-200 self-start shadow-xs">
          {(["ALL", "AVAILABLE", "PASSED", "ATTEMPTED"] as ExamFilter[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === tab
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {tab === "ALL" && `All Exams (${exams.length})`}
              {tab === "AVAILABLE" && `Can Attempt (${exams.filter((e) => e.canAttempt).length})`}
              {tab === "PASSED" && `Passed (${exams.filter((e) => e.latestAttempt?.isPassed).length})`}
              {tab === "ATTEMPTED" && `Attempted (${exams.filter((e) => (e.userAttemptCount || 0) > 0).length})`}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by exam or course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors shadow-xs"
          />
        </div>
      </div>

      {/* 3. Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold">Error loading exams</p>
            <p className="text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* 4. Exams Cards Grid */}
      {filteredExams.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-white border border-slate-200 space-y-3 shadow-sm">
          <FileQuestion className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Assessments Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? "No assessments matched your search criteria. Try a different query."
              : "There are currently no published assessments available for your enrolled courses."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map((exam) => {
            const hasAttempts = (exam.userAttemptCount || 0) > 0;
            const isPassed = exam.latestAttempt?.isPassed === true;
            const latestPct = exam.latestAttempt?.percentage;

            return (
              <div
                key={exam.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md flex flex-col justify-between transition-all space-y-5"
              >
                {/* Header: Course & Exam Type */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 truncate font-mono">
                      {exam.course?.title || "Course Assessment"}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                      {exam.type === "FINAL_EXAM" ? "Final Exam" : "Module Quiz"}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 tracking-tight leading-snug line-clamp-2">
                    {exam.title}
                  </h3>

                  {exam.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {exam.description}
                    </p>
                  )}
                </div>

                {/* Metrics Badges */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100 text-center">
                  <div>
                    <div className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {exam.durationMinutes}m
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold mt-0.5">Duration</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      {exam.totalMarks}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold mt-0.5">Marks</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      {exam.passingPercentage}%
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold mt-0.5">Passing</div>
                  </div>
                </div>

                {/* Attempt Status Banner */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      Attempts:{" "}
                      <span className="font-semibold text-slate-800">
                        {exam.userAttemptCount || 0} / {exam.maxAttempts}
                      </span>
                    </span>

                    {hasAttempts && (
                      <span
                        className={`flex items-center gap-1 font-bold ${
                          isPassed ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {isPassed ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Passed ({latestPct}%)</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>Score: {latestPct}%</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Action Button */}
                  {exam.canAttempt ? (
                    <button
                      type="button"
                      onClick={() => onStartExam(exam.id)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-sm transition-all"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>{hasAttempts ? "Resume / Retake Exam" : "Start Assessment"}</span>
                    </button>
                  ) : (
                    <div className="w-full py-2 px-4 rounded-lg text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 text-center">
                      Attempts Limit Reached ({exam.maxAttempts}/{exam.maxAttempts})
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
