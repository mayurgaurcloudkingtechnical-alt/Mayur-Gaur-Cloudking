import { useState } from "react";
import {
  Lock,
  GraduationCap,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Monitor,
  ArrowRight,
} from "lucide-react";
import { UserProfile } from "../types/electron";
import { SoftlabLogo } from "./common/SoftlabLogo";

interface LoginScreenProps {
  onLoginSuccess: (user: UserProfile, accessToken: string) => void;
  sessionExpiredMessage?: string | null;
}

export default function LoginScreen({
  onLoginSuccess,
  sessionExpiredMessage,
}: LoginScreenProps) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    sessionExpiredMessage || null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = identifier.trim();
    if (!trimmed) {
      setErrorMessage("Please enter your email or enrollment number.");
      return;
    }

    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      if (!window.electronAPI?.auth) {
        throw new Error("Electron native authentication bridge is unavailable.");
      }

      const res = await window.electronAPI.auth.login({
        identifier: trimmed,
        password,
      });

      if (!res.authenticated || !res.user || !res.accessToken) {
        setErrorMessage(res.error || "Authentication failed. Please verify credentials.");
        return;
      }

      onLoginSuccess(res.user, res.accessToken);
    } catch (err: any) {
      console.error("[LoginScreen] Error during login:", err);
      setErrorMessage(err.message || "An unexpected error occurred during login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 selection:bg-emerald-500 selection:text-white relative overflow-hidden py-12">
      {/* Background ambient glow matching SoftLab emerald/teal brand */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 z-10">
        {/* Official SoftLab Global Brand Logo */}
        <div className="flex justify-center mb-2">
          <SoftlabLogo size="lg" variant="dark" showTagline={true} />
        </div>

        {/* Login Card styled with emerald accents and top bar */}
        <div className="border-slate-800 bg-slate-900/95 backdrop-blur-xl shadow-2xl text-white rounded-2xl overflow-hidden border-2 border-emerald-500/20">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400" />

          <div className="p-7 space-y-6">
            <div className="text-center space-y-1">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 mb-2">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Student Portal Login
              </h2>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                <Monitor className="w-3 h-3" />
                <span>Windows Desktop Edition</span>
              </div>
              <p className="text-xs text-slate-400 pt-1">
                Enter your unique Enrollment Number or Email to access your classes & exams
              </p>
            </div>

            {/* Error / Alert banner */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3 text-rose-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">{errorMessage}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Identifier field */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-200">
                  Student Enrollment Number or Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-400">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    disabled={loading}
                    placeholder="e.g. SLG-2026-AIML-001 or student@softlabglobal.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors disabled:opacity-50 font-mono tracking-wide"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Admission receipt enrollment number (jaise <span className="text-emerald-400 font-mono font-bold">SLG-2026-AIML-001</span>).
                </p>
              </div>

              {/* Password field */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-200">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold tracking-wide transition-all shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Desktop</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Security & Platform Badges */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Windows DPAPI Encrypted</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-teal-400" />
                <span>Context Isolation Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info matching Web LMS */}
        <p className="text-center text-[11px] text-slate-400 leading-relaxed">
          Civil Lines Campus: SoftLab Global, 211/C/59, M.G. Marg, Civil Lines, Prayagraj, UP 211001
          <br />
          Student Desk Helpline: +91 9196596975 | Email: info@softlabglobal.com
        </p>
      </div>
    </div>
  );
}
