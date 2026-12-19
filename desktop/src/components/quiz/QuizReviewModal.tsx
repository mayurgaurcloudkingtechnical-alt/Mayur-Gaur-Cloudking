import { AlertTriangle, X, Loader2 } from "lucide-react";
import { AnswerState } from "../../types/quiz";

interface QuizReviewModalProps {
  isOpen: boolean;
  totalQuestions: number;
  questionIds: string[];
  answers: Record<string, AnswerState>;
  currentIndex: number;
  isSubmitting: boolean;
  onSelectQuestion: (index: number) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function QuizReviewModal({
  isOpen,
  totalQuestions,
  questionIds,
  answers,
  currentIndex,
  isSubmitting,
  onSelectQuestion,
  onClose,
  onSubmit,
}: QuizReviewModalProps) {
  if (!isOpen) return null;

  let answeredCount = 0;
  let reviewCount = 0;
  let unansweredCount = 0;

  questionIds.forEach((qId) => {
    const a = answers[qId];
    if (a?.answer && a.answer.trim().length > 0) {
      answeredCount++;
    } else {
      unansweredCount++;
    }
    if (a?.isMarked) {
      reviewCount++;
    }
  });

  const hasUnanswered = unansweredCount > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-900">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Assessment Review</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Review your answered questions before final submission.
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          {/* Warning banner if unanswered */}
          {hasUnanswered && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-amber-900">Unanswered Questions Detected</p>
                <p className="text-amber-800 leading-relaxed">
                  You have <span className="font-bold text-amber-950">{unansweredCount}</span> unanswered{" "}
                  question{unansweredCount > 1 ? "s" : ""} out of {totalQuestions}. Once submitted,
                  you cannot change your answers.
                </p>
              </div>
            </div>
          )}

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
              <div className="text-2xl font-black text-emerald-800">{answeredCount}</div>
              <div className="text-xs font-semibold text-emerald-700 mt-1 uppercase">Answered</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
              <div className="text-2xl font-black text-amber-800">{reviewCount}</div>
              <div className="text-xs font-semibold text-amber-700 mt-1 uppercase">For Review</div>
            </div>
            <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-center">
              <div className="text-2xl font-black text-slate-700">{unansweredCount}</div>
              <div className="text-xs font-semibold text-slate-500 mt-1 uppercase">Unanswered</div>
            </div>
          </div>

          {/* Question Grid */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Click any question to inspect or change answer:
            </h4>
            <div className="grid grid-cols-8 gap-2">
              {questionIds.map((qId, idx) => {
                const a = answers[qId];
                const isAnswered = a?.answer && a.answer.trim().length > 0;
                const isMarked = a?.isMarked;
                const isCurrent = idx === currentIndex;

                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => {
                      onSelectQuestion(idx);
                      onClose();
                    }}
                    className={`relative h-11 rounded-lg border flex items-center justify-center text-xs font-semibold transition-all ${
                      isAnswered
                        ? "bg-emerald-600 text-white font-bold border-emerald-600"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    } ${isCurrent ? "ring-2 ring-emerald-500 ring-offset-1" : ""}`}
                  >
                    <span>{idx + 1}</span>
                    {isMarked && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[9px] font-black">
                        ★
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition-colors disabled:opacity-50 shadow-xs"
          >
            Continue Answering
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-sm transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Attempt...</span>
              </>
            ) : (
              <span>Submit Assessment Now</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
