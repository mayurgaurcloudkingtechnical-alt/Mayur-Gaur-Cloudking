import { useRef, useState } from "react";
import { Play, AlertCircle, Video, Shield } from "lucide-react";

export interface VideoPlayerProps {
  bunnyVideoId?: string | null;
  videoUrl?: string | null;
  lessonTitle: string;
  watermark: {
    email: string;
    timestamp: string;
  };
}

export function VideoPlayer({
  bunnyVideoId,
  videoUrl,
  lessonTitle,
  watermark,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const hasDirectVideo = Boolean(videoUrl);
  const hasBunnyStream = Boolean(bunnyVideoId);

  return (
    <div className="relative w-full aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center group select-none">
      {/* Dynamic Security Watermark Overlay */}
      <div className="absolute inset-0 p-4 pointer-events-none z-20 flex flex-col justify-between opacity-25 select-none">
        <div className="text-[11px] font-mono text-white tracking-wider">
          {watermark.email} • {watermark.timestamp}
        </div>
        <div className="text-[11px] font-mono text-white tracking-wider self-end">
          SOFTLAB GLOBAL LMS • {watermark.email}
        </div>
      </div>

      {hasDirectVideo ? (
        <video
          ref={videoRef}
          src={videoUrl!}
          controls
          className="w-full h-full object-contain z-10"
          onError={() => setPlaybackError("Unable to load video stream. The media server may be temporarily unreachable.")}
        >
          Your browser does not support the video tag.
        </video>
      ) : hasBunnyStream ? (
        <div className="flex flex-col items-center justify-center p-8 text-center max-w-md space-y-4 z-10">
          <div className="w-16 h-16 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-600/10">
            <Video className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
              <Shield className="w-3.5 h-3.5" />
              Bunny.net Stream Provisioned
            </div>
            <h4 className="text-base font-bold text-white tracking-tight">{lessonTitle}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Video stream asset ID: <code className="text-emerald-300 font-mono">{bunnyVideoId}</code>.
              Secure high-definition HLS streaming is authorized for your active student enrollment.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 text-center max-w-md space-y-4 z-10">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
            <Play className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-slate-300">{lessonTitle}</h4>
            <p className="text-xs text-slate-500">
              Video streaming session is scheduled by the course faculty. Review lecture materials and documentation below.
            </p>
          </div>
        </div>
      )}

      {playbackError && (
        <div className="absolute inset-0 bg-slate-950/90 z-30 flex flex-col items-center justify-center p-6 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-400" />
          <p className="text-xs text-rose-300 max-w-sm">{playbackError}</p>
          <button
            onClick={() => {
              setPlaybackError(null);
              if (videoRef.current) videoRef.current.load();
            }}
            className="px-3.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium border border-rose-500/20 transition-colors"
          >
            Retry Playback
          </button>
        </div>
      )}
    </div>
  );
}
