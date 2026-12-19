import { Bookmark, Star, CheckCircle2 } from "lucide-react";
import { QuizQuestionItem, QuestionOption } from "../../types/quiz";

interface QuestionCardProps {
  question: QuizQuestionItem;
  questionIndex: number;
  totalQuestions: number;
  selectedAnswer: string | null;
  isMarkedForReview: boolean;
  marks: number;
  negativeMarking: boolean;
  negativeMarksPerQuestion: number;
  saveStatus?: string;
  onSelectAnswer: (answer: string | null) => void;
  onToggleReview: () => void;
}

export function QuestionCard({
  question,
  questionIndex,
  totalQuestions,
  selectedAnswer,
  isMarkedForReview,
  marks,
  negativeMarking,
  negativeMarksPerQuestion,
  saveStatus = "Saved",
  onSelectAnswer,
  onToggleReview,
}: QuestionCardProps) {
  const isMcq = question.type === "MCQ";
  const isTrueFalse = question.type === "TRUE_FALSE";
  const isShortAnswer = question.type === "SHORT_ANSWER";

  // Normalize options list safely
  let optionsList: QuestionOption[] = [];
  if (isMcq && Array.isArray(question.options)) {
    optionsList = question.options;
  } else if (isTrueFalse) {
    optionsList = [
      { id: "true", text: "True" },
      { id: "false", text: "False" },
    ];
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
      {/* 1. Header Row */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Question {questionIndex + 1} of {totalQuestions}
          </span>
          <span className="flex items-center gap-1.5 text-[11px] text-slate-500 italic">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {saveStatus}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-mono">
            {marks} Mark{marks > 1 ? "s" : ""}
          </span>
          {negativeMarking && negativeMarksPerQuestion > 0 && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              -{negativeMarksPerQuestion} Negative
            </span>
          )}
        </div>
      </div>

      {/* 2. Question Text */}
      <div className="space-y-2">
        <h3 className="text-base font-bold text-slate-900 leading-relaxed">
          {question.questionText}
        </h3>
      </div>

      {/* 3. Answers Section */}
      {isShortAnswer ? (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
            Your Written Answer:
          </label>
          <textarea
            value={selectedAnswer || ""}
            onChange={(e) => {
              const val = e.target.value;
              onSelectAnswer(val.trim() === "" ? null : val);
            }}
            placeholder="Type your response here..."
            rows={4}
            className="w-full bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors resize-y shadow-xs"
          />
        </div>
      ) : (
        <div className="space-y-3">
          {optionsList.map((opt, optIdx) => {
            const isSelected = selectedAnswer === opt.id;
            const letterLabel = String.fromCharCode(65 + optIdx); // A, B, C, D...

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectAnswer(isSelected ? null : opt.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl text-left border transition-all ${
                  isSelected
                    ? "bg-emerald-50/90 border-2 border-emerald-600 text-slate-900 shadow-xs"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                }`}
              >
                {/* Radio Circle & Letter */}
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                    isSelected
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {letterLabel}
                </div>

                {/* Option Text */}
                <span className={`text-sm leading-relaxed ${isSelected ? "font-bold text-slate-900" : ""}`}>
                  {opt.text}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 4. Footer Actions (Mark for Review) */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={onToggleReview}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
            isMarkedForReview
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          {isMarkedForReview ? (
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
          ) : (
            <Bookmark className="w-4 h-4" />
          )}
          <span>{isMarkedForReview ? "Marked for Review" : "Mark for Review"}</span>
        </button>

        <span className="text-xs text-slate-500">
          {selectedAnswer ? "Answer recorded" : "No answer selected"}
        </span>
      </div>
    </div>
  );
}
