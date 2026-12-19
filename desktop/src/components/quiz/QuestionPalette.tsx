import { AnswerState } from "../../types/quiz";

interface QuestionPaletteProps {
  totalQuestions: number;
  questionIds: string[];
  answers: Record<string, AnswerState>;
  currentIndex: number;
  onSelectQuestion: (index: number) => void;
}

export function QuestionPalette({
  totalQuestions,
  questionIds,
  answers,
  currentIndex,
  onSelectQuestion,
}: QuestionPaletteProps) {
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

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
      {/* 1. Header & Summary Stats */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center justify-between">
          <span>Question Palette</span>
          <span className="text-[10px] text-slate-500 font-mono font-normal">{totalQuestions} Qs</span>
        </h4>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2">
            <div className="text-sm font-extrabold text-emerald-800">{answeredCount}</div>
            <div className="text-[10px] uppercase font-semibold text-emerald-700">Answered</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2">
            <div className="text-sm font-extrabold text-amber-800">{reviewCount}</div>
            <div className="text-[10px] uppercase font-semibold text-amber-700">Review</div>
          </div>
          <div className="bg-slate-100 border border-slate-200 rounded-lg p-2">
            <div className="text-sm font-extrabold text-slate-700">{unansweredCount}</div>
            <div className="text-[10px] uppercase font-semibold text-slate-500">Left</div>
          </div>
        </div>
      </div>

      {/* 2. Question Buttons Grid */}
      <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1">
        {questionIds.map((qId, index) => {
          const a = answers[qId];
          const isAnswered = a?.answer && a.answer.trim().length > 0;
          const isMarked = a?.isMarked;
          const isCurrent = index === currentIndex;

          let btnClass = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
          if (isAnswered) {
            btnClass = "bg-emerald-600 border-emerald-600 text-white font-bold shadow-xs";
          }
          if (isCurrent) {
            btnClass += " ring-2 ring-emerald-500 ring-offset-1";
          }

          return (
            <button
              key={qId}
              type="button"
              onClick={() => onSelectQuestion(index)}
              className={`relative h-10 rounded-lg border flex items-center justify-center text-xs transition-all ${btnClass}`}
              title={`Question ${index + 1}${isAnswered ? " (Answered)" : " (Unanswered)"}${isMarked ? " (Marked for review)" : ""}`}
            >
              <span>{index + 1}</span>

              {/* Star badge for marked for review */}
              {isMarked && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[9px] font-black shadow-xs">
                  ★
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Legend */}
      <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-emerald-600 border border-emerald-600" />
          <span>Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-amber-50 border border-amber-200 flex items-center justify-center text-[8px] text-amber-700">
            ★
          </div>
          <span>Marked for review</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-slate-50 border border-slate-200" />
          <span>Unanswered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded border-2 border-emerald-500 bg-white" />
          <span>Current question</span>
        </div>
      </div>
    </div>
  );
}
