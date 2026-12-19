import { useEffect, useState, useCallback, useRef } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Play,
  Send,
  Loader2,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { quizApi } from "../api/quiz";
import {
  StudentExamViewDetails,
  ExamAttemptRecord,
  AnswerState,
  AttemptResultResponse,
} from "../types/quiz";
import { QuizTimer } from "../components/quiz/QuizTimer";
import { QuestionCard } from "../components/quiz/QuestionCard";
import { QuestionPalette } from "../components/quiz/QuestionPalette";
import { QuizReviewModal } from "../components/quiz/QuizReviewModal";
import { QuizResultView } from "../components/quiz/QuizResultView";

type RunnerStage = "INSTRUCTIONS" | "RUNNER" | "RESULT";

interface ExamRunnerViewProps {
  examId: string;
  onExit: () => void;
}

export function ExamRunnerView({ examId, onExit }: ExamRunnerViewProps) {
  // 1. Stage & Core Data State
  const [stage, setStage] = useState<RunnerStage>("INSTRUCTIONS");
  const [examData, setExamData] = useState<StudentExamViewDetails | null>(null);
  const [attempt, setAttempt] = useState<ExamAttemptRecord | null>(null);
  const [result, setResult] = useState<AttemptResultResponse | null>(null);

  // 2. Loading & Error State
  const [loading, setLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string>("Saved");

  // 3. Question & Answers State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  // Save debounce timer ref
  const saveTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});

  // 4. Load Exam Instructions View
  const loadExamDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await quizApi.getStudentExam(examId);
      setExamData(data);
    } catch (err: any) {
      console.error("[ExamRunnerView] Error loading exam details:", err);
      setError(err?.message || "Failed to load examination details.");
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    loadExamDetails();
  }, [loadExamDetails]);

  // 5. Start / Resume Attempt
  const handleStartAttempt = async () => {
    try {
      setIsStarting(true);
      setError(null);
      const attemptRecord = await quizApi.startAttempt(examId);
      setAttempt(attemptRecord);

      // Restore saved answers from attempt record
      const initialAnswers: Record<string, AnswerState> = {};
      if (Array.isArray(attemptRecord.answers)) {
        attemptRecord.answers.forEach((ans) => {
          initialAnswers[ans.questionId] = {
            answer: ans.selectedAnswer,
            isMarked: ans.isMarkedForReview,
            isSaved: true,
          };
        });
      }
      setAnswers(initialAnswers);
      setCurrentIndex(0);
      setStage("RUNNER");
    } catch (err: any) {
      console.error("[ExamRunnerView] Failed to start attempt:", err);
      setError(err?.message || "Failed to start assessment attempt.");
    } finally {
      setIsStarting(false);
    }
  };

  // 6. Autosave Answer with Debounce
  const handleSelectAnswer = (questionId: string, selectedAnswer: string | null) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        answer: selectedAnswer,
        isMarked: prev[questionId]?.isMarked || false,
        isSaved: false,
      },
    }));

    setSaveStatus("Saving...");

    if (saveTimeoutRef.current[questionId]) {
      clearTimeout(saveTimeoutRef.current[questionId]);
    }

    saveTimeoutRef.current[questionId] = setTimeout(async () => {
      if (!attempt?.id) return;
      try {
        await quizApi.saveAnswer(attempt.id, questionId, selectedAnswer);
        setSaveStatus("Saved");
        setAnswers((prev) => ({
          ...prev,
          [questionId]: {
            ...prev[questionId],
            isSaved: true,
          },
        }));
      } catch (err) {
        console.error("[ExamRunnerView] Autosave failed:", err);
        setSaveStatus("Save failed");
      }
    }, 500);
  };

  // 7. Toggle Mark for Review
  const handleToggleReview = async (questionId: string) => {
    const current = answers[questionId];
    const newMarked = !current?.isMarked;

    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        answer: prev[questionId]?.answer || null,
        isMarked: newMarked,
        isSaved: true,
      },
    }));

    if (attempt?.id) {
      try {
        await quizApi.saveAnswer(
          attempt.id,
          questionId,
          current?.answer || null,
          newMarked
        );
      } catch (err) {
        console.error("[ExamRunnerView] Failed to toggle review:", err);
      }
    }
  };

  // 8. Submit Attempt (Normal or Timeout)
  const handleSubmitAttempt = async (isTimeout = false) => {
    if (!attempt?.id || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError(null);

      await quizApi.submitAttempt(attempt.id, isTimeout);
      const gradedResult = await quizApi.getAttemptResult(attempt.id);
      setResult(gradedResult);
      setIsReviewOpen(false);
      setStage("RESULT");
    } catch (err: any) {
      console.error("[ExamRunnerView] Submit attempt failed:", err);
      setError(err?.message || "Failed to submit assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 9. Retake Handler
  const handleRetake = () => {
    setStage("INSTRUCTIONS");
    loadExamDetails();
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading assessment...</p>
      </div>
    );
  }

  if (error && stage === "INSTRUCTIONS") {
    return (
      <div className="max-w-2xl mx-auto p-8 bg-white border border-slate-200 rounded-2xl space-y-4 text-center shadow-sm">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Assessment Error</h3>
        <p className="text-xs text-rose-600">{error}</p>
        <button
          onClick={onExit}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  // ================= STAGE 1: INSTRUCTIONS =================
  if (stage === "INSTRUCTIONS" && examData) {
    const { exam, attemptCount, canAttempt } = examData;
    const questionsCount = exam.questions?.length || 0;

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
        {/* Back navigation */}
        <button
          onClick={onExit}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Assessments</span>
        </button>

        {/* Instructions Container */}
        <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-8">
          {/* Header */}
          <div className="space-y-3 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-mono">
                {exam.type === "FINAL_EXAM" ? "Final Examination" : "Module Assessment"}
              </span>
              <span className="text-xs text-slate-500">
                Course: <strong className="text-slate-800">{exam.course.title}</strong>
              </span>
            </div>

            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {exam.title}
            </h1>

            {exam.description && (
              <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                {exam.description}
              </p>
            )}
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
              <Clock className="w-5 h-5 text-emerald-600 mx-auto mb-2" />
              <div className="text-xl font-black text-slate-900">{exam.durationMinutes} Min</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold mt-1">Time Limit</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
              <div className="text-xl font-black text-slate-900 mt-5">{exam.totalMarks}</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold mt-1">Total Marks</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
              <div className="text-xl font-black text-emerald-700 mt-5">{exam.passingPercentage}%</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold mt-1">Passing Mark</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
              <div className="text-xl font-black text-slate-900 mt-5">
                {attemptCount} / {exam.maxAttempts}
              </div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold mt-1">Attempts Used</div>
            </div>
          </div>

          {/* Negative Marking Alert */}
          {exam.negativeMarking && exam.negativeMarksPerQuestion > 0 && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-rose-900">Negative Marking Rule Active</p>
                <p className="text-rose-700">
                  Each incorrect answer will deduct {exam.negativeMarksPerQuestion} marks. Unanswered questions receive 0 marks.
                </p>
              </div>
            </div>
          )}

          {/* Guidelines */}
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Examination Guidelines & Academic Integrity
            </h3>
            <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside leading-relaxed">
              <li>This examination is strictly timed. The countdown begins as soon as you press Start.</li>
              <li>Your answers autosave continuously to the server; you may navigate freely between questions.</li>
              <li>You may use "Mark for Review" to flag items for double-checking before final submission.</li>
              <li>When the timer expires, all saved answers are automatically locked and submitted.</li>
            </ul>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {questionsCount} Questions in this assessment
            </span>

            {canAttempt ? (
              <button
                type="button"
                onClick={handleStartAttempt}
                disabled={isStarting}
                className="flex items-center gap-2 px-8 py-3 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm active:scale-95 transition-all disabled:opacity-50"
              >
                {isStarting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing Exam Attempt...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>{attemptCount > 0 ? "Resume / Retake Exam" : "Start Assessment Now"}</span>
                  </>
                )}
              </button>
            ) : (
              <div className="px-6 py-2.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200">
                Maximum Attempts Reached ({exam.maxAttempts}/{exam.maxAttempts})
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ================= STAGE 2: ACTIVE RUNNER =================
  if (stage === "RUNNER" && examData && attempt) {
    const questions = examData.exam.questions || [];
    const currentQuestionWrapper = questions[currentIndex];
    const currentQuestion = currentQuestionWrapper?.question;
    const questionIds = questions.map((q) => q.question.id);

    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        {/* Runner Header Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-slate-900 tracking-tight truncate max-w-md">
              {examData.exam.title}
            </h2>
            <span className="text-xs text-slate-500">
              ({currentIndex + 1} of {questions.length})
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Server-authoritative Timer */}
            <QuizTimer
              startedAt={attempt.startedAt}
              durationMinutes={examData.exam.durationMinutes}
              onTimeout={() => handleSubmitAttempt(true)}
            />

            {/* Review & Submit Button */}
            <button
              type="button"
              onClick={() => setIsReviewOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-sm active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Review & Submit</span>
            </button>
          </div>
        </div>

        {/* Runner Body Layout: Question Card (Left) + Palette (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          <div className="lg:col-span-3 space-y-6">
            {currentQuestion ? (
              <QuestionCard
                question={currentQuestion}
                questionIndex={currentIndex}
                totalQuestions={questions.length}
                selectedAnswer={answers[currentQuestion.id]?.answer || null}
                isMarkedForReview={answers[currentQuestion.id]?.isMarked || false}
                marks={currentQuestionWrapper.marksOverride || currentQuestion.marks}
                negativeMarking={examData.exam.negativeMarking}
                negativeMarksPerQuestion={examData.exam.negativeMarksPerQuestion}
                saveStatus={saveStatus}
                onSelectAnswer={(ans) => handleSelectAnswer(currentQuestion.id, ans)}
                onToggleReview={() => handleToggleReview(currentQuestion.id)}
              />
            ) : (
              <div className="p-8 text-center text-slate-500">Question not found</div>
            )}

            {/* Previous & Next Navigation Controls */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Question</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))
                }
                disabled={currentIndex === questions.length - 1}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors shadow-xs"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Palette */}
          <div className="lg:col-span-1">
            <QuestionPalette
              totalQuestions={questions.length}
              questionIds={questionIds}
              answers={answers}
              currentIndex={currentIndex}
              onSelectQuestion={(idx) => setCurrentIndex(idx)}
            />
          </div>
        </div>

        {/* Review Modal Dialog */}
        <QuizReviewModal
          isOpen={isReviewOpen}
          totalQuestions={questions.length}
          questionIds={questionIds}
          answers={answers}
          currentIndex={currentIndex}
          isSubmitting={isSubmitting}
          onSelectQuestion={(idx) => setCurrentIndex(idx)}
          onClose={() => setIsReviewOpen(false)}
          onSubmit={() => handleSubmitAttempt(false)}
        />
      </div>
    );
  }

  // ================= STAGE 3: RESULT VIEW =================
  if (stage === "RESULT" && result) {
    return (
      <QuizResultView
        result={result}
        canRetake={examData?.canAttempt ?? false}
        onRetake={handleRetake}
        onContinue={onExit}
      />
    );
  }

  return null;
}
