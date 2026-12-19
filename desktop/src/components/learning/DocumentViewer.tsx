import { useState } from "react";
import { FileText, Download, Loader2, AlertCircle, ExternalLink, ShieldCheck } from "lucide-react";
import { learningApi } from "../../api/learning";

interface DocumentViewerProps {
  enrollmentId: string;
  lessonId: string;
  fileName?: string | null;
  fileSizeBytes?: number | null;
  mimeType?: string | null;
}

export function DocumentViewer({
  enrollmentId,
  lessonId,
  fileName,
  fileSizeBytes,
  mimeType,
}: DocumentViewerProps) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "Resource document";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    try {
      const res = await learningApi.getLessonResourceDownloadUrl(enrollmentId, lessonId);
      if (res.available && res.downloadUrl) {
        window.open(res.downloadUrl, "_blank");
      } else {
        setError(res.message || "Document resource is not currently available for download.");
      }
    } catch (err: any) {
      console.error("[DocumentViewer] Download request error:", err);
      setError(err?.message || "Failed to generate authorized resource link.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 tracking-tight">
              {fileName || "Lecture Handout & Documentation"}
            </h4>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{formatFileSize(fileSizeBytes)}</span>
              {mimeType && (
                <>
                  <span>•</span>
                  <span className="font-mono text-[11px] text-slate-400">{mimeType}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold tracking-wide transition-all shadow-sm disabled:opacity-50 shrink-0"
        >
          {downloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Authorizing Link...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download File</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Authenticated 5-minute presigned download link. No credentials exposed.</span>
      </div>
    </div>
  );
}
