// SoftLab Global Desktop — Unified Shell Fallback
// In production, Electron main process (electron/main.ts) loads https://lms.softlabglobal.com directly,
// delivering the unified LMS + CRM + ERP + HRMS + Placement + Call Intelligence + SIA AI application.

export default function App() {
  const targetUrl = "https://lms.softlabglobal.com";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
        <h1 className="text-xl font-bold text-white mb-2">SoftLab Global Enterprise Suite</h1>
        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
          Unified LMS, CRM, ERP, HRMS, Placement, Call Intelligence &amp; SIA AI Assistant.
        </p>
        <button
          type="button"
          onClick={() => {
            window.location.href = targetUrl;
          }}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
        >
          Open Unified Portal
        </button>
      </div>
    </div>
  );
}
