import { BookOpen } from "lucide-react";

interface RichTextContentProps {
  title: string;
  summary?: string | null;
  bodyHtml?: string | null;
  bodyText?: string | null;
  topics?: string[];
}

export function RichTextContent({
  title,
  summary,
  bodyHtml,
  bodyText,
  topics,
}: RichTextContentProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-sm space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h3>
          <p className="text-xs text-slate-500">Lecture Notes & Course Curriculum Content</p>
        </div>
      </div>

      {summary && (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed font-sans">
          {summary}
        </div>
      )}

      {topics && topics.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Core Concepts Covered
          </span>
          <div className="flex flex-wrap gap-2">
            {topics.map((topic, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-medium"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {bodyHtml ? (
        <div
          className="prose max-w-none text-sm text-slate-700 leading-relaxed space-y-4"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      ) : bodyText ? (
        <div className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">
          {bodyText}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic">
          No additional lecture notes for this topic. Follow instructor live instruction or video stream.
        </p>
      )}
    </div>
  );
}
