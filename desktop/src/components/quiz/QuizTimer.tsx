import { useState, useEffect, useRef } from "react";
import { Clock, AlertTriangle } from "lucide-react";

interface QuizTimerProps {
  startedAt: string | Date;
  durationMinutes: number;
  onTimeout: () => void;
}

export function QuizTimer({
  startedAt,
  durationMinutes,
  onTimeout,
}: QuizTimerProps) {
  const calculateRemainingSeconds = () => {
    const startMs = new Date(startedAt).getTime();
    const totalSecs = durationMinutes * 60;
    const elapsedSecs = Math.floor((Date.now() - startMs) / 1000);
    return Math.max(0, totalSecs - elapsedSecs);
  };

  const [secondsRemaining, setSecondsRemaining] = useState<number>(calculateRemainingSeconds);
  const timeoutTriggeredRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = calculateRemainingSeconds();
      setSecondsRemaining(remaining);

      if (remaining <= 0 && !timeoutTriggeredRef.current) {
        timeoutTriggeredRef.current = true;
        clearInterval(timer);
        onTimeout();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [startedAt, durationMinutes, onTimeout]);

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const timeFormatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const isLowTime = secondsRemaining <= 60;
  const isWarning = secondsRemaining <= 300 && !isLowTime;

  return (
    <div
      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-mono font-bold tracking-wider transition-colors select-none ${
        isLowTime
          ? "bg-rose-50 border-rose-200 text-rose-700 animate-pulse"
          : isWarning
          ? "bg-amber-50 border-amber-200 text-amber-800"
          : "bg-slate-50 border-slate-200 text-slate-800"
      }`}
    >
      {isLowTime ? (
        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
      ) : (
        <Clock className="w-4 h-4 text-slate-500 shrink-0" />
      )}
      <span>{timeFormatted}</span>
      {isLowTime && <span className="text-[10px] uppercase font-sans font-semibold text-rose-700">Urgent</span>}
    </div>
  );
}
