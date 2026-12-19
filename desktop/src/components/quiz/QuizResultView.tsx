import { Trophy, AlertCircle, Clock, CheckCircle2, XCircle, RotateCcw, ArrowRight, HelpCircle } from "lucide-react";
import { AttemptResultResponse } from "../../types/quiz";

interface QuizResultViewProps {
  result: AttemptResultResponse;
  canRetake: boolean;
  onRetake: () => void;
  onContinue: () => void;
}

export function QuizResultView({
  result,
  canRetake,
  onRetake,
  onContinue,
}: QuizResultViewProps) {
  const {
    exam,
    isPassed,
    percentage,
    finalScore,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    unansweredQuestions,
    timeTakenSeconds,
    answers,
  } = result;

  const mins = Math.floor((timeTakenSeconds || 0) / 60);
  const secs = (timeTakenSeconds || 0) % 60;
  const timeTakenFormatted = `${mins}m ${secs}s`;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* 1. Result Status Banner */}
      <div
        className={`p-8 rounded-2xl border shadow-sm flex flex-col items-center text-center space-y-4 ${
          isPassed
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-rose-50 border-rose-200 text-rose-900"
        }`}
      >
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-xs ${
            isPassed ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
          }`}
        >
          {isPassed ? <Trophy className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
        </div>

        <div className="space-y-1">
          <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full bg-white/80 border border-current/20">
            {isPassed ? "Assessment Passed" : "Proficiency Threshold Not Met"}
          </span>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 mt-2">
            {exam.title}
          </h2>
          <p className="text-xs text-slate-600 max-w-lg mx-auto">
            {isPassed
              ? "Congratulations! You have satisfied the academic passing criteria for this assessment."
              : `Minimum passing mark is ${exam.passingPercentage}%. You can review the course material and attempt this assessment again.`}
          </p>
        </div>
      </div>

      {/* 2. Score Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 text-center shadow-sm">
          <div className="text-xs uppercase font-bold text-slate-500 tracking-wider">Final Score</div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {finalScore}{" "}
            <span className="text-xs font-medium text-slate-500">/ {exam.totalMarks}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 text-center shadow-sm">
          <div className="text-xs uppercase font-bold text-slate-500 tracking-wider">Percentage</div>
          <div
            className={`text-3xl font-black mt-2 ${
              isPassed ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {percentage}%
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 text-center shadow-sm">
          <div className="text-xs uppercase font-bold text-slate-500 tracking-wider">Required</div>
          <div className="text-3xl font-black text-slate-800 mt-2">
            {exam.passingPercentage}%
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 text-center shadow-sm">
          <div className="text-xs uppercase font-bold text-slate-500 tracking-wider">Time Taken</div>
          <div className="text-2xl font-bold text-slate-800 mt-2 flex items-center justify-center gap-1.5 font-mono">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{timeTakenFormatted}</span>
          </div>
        </div>
      </div>

      {/* 3. Performance Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100">
          Performance Breakdown
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="text-xl font-bold text-slate-800">{totalQuestions}</div>
            <div className="text-[11px] text-slate-500 mt-1 uppercase font-semibold">Total Questions</div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
            <div className="text-xl font-bold text-emerald-800">{correctAnswers}</div>
            <div className="text-[11px] text-emerald-700 mt-1 uppercase font-semibold">Correct</div>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
            <div className="text-xl font-bold text-rose-800">{incorrectAnswers}</div>
            <div className="text-[11px] text-rose-700 mt-1 uppercase font-semibold">Incorrect</div>
          </div>
          <div className="p-3 bg-slate-100 rounded-xl border border-slate-200">
            <div className="text-xl font-bold text-slate-600">{unansweredQuestions}</div>
            <div className="text-[11px] text-slate-500 mt-1 uppercase font-semibold">Unanswered</div>
          </div>
        </div>
      </div>

      {/* 4. Question Review (if permitted by exam rules) */}
      {exam.allowReview && Array.isArray(answers) && answers.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Question Review
            </h3>
            <span className="text-xs text-emerald-700 font-medium">Detailed Review Enabled</span>
          </div>

          <div className="space-y-4">
            {answers.map((ans, idx) => {
              const questionDetail = exam.questions?.find(
                (q) => q.questionId === ans.questionId
              )?.question;
              const isCorrect = ans.isCorrect;

              return (
                <div
                  key={ans.id}
                  className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      Question {idx + 1}
                    </span>
                    <span
                      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                        isCorrect
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : ans.selectedAnswer
                          ? "bg-rose-50 text-rose-800 border border-rose-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Correct</span>
                        </>
                      ) : ans.selectedAnswer ? (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Incorrect</span>
                        </>
                      ) : (
                        <>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                          <span>Unanswered</span>
                        </>
                      )}
                    </span>
                  </div>

                  {questionDetail && (
                    <p className="text-sm text-slate-900 font-medium">
                      {questionDetail.questionText}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-xs">
                    <div className="text-slate-600">
                      <span>Your Response: </span>
                      <span className="font-semibold text-slate-900">
                        {ans.selectedAnswer || "None"}
                      </span>
                    </div>
                    <div className="font-semibold text-emerald-800 font-mono">
                      Marks: {ans.marksAwarded}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Bottom Navigation Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onContinue}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          <span>Return to Exams List</span>
        </button>

        {canRetake && (
          <button
            type="button"
            onClick={onRetake}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Assessment</span>
          </button>
        )}
      </div>
    </div>
  );
}
