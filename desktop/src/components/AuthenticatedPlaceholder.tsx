import { useState } from "react";
import {
  LogOut,
  User,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  Cpu,
  Monitor,
  Key,
} from "lucide-react";
import { UserProfile } from "../types/electron";
import { SoftlabLogo } from "./common/SoftlabLogo";

interface AuthenticatedPlaceholderProps {
  user: UserProfile;
  deviceId: string;
  onLogout: () => void;
}

export default function AuthenticatedPlaceholder({
  user,
  deviceId,
  onLogout,
}: AuthenticatedPlaceholderProps) {
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      if (window.electronAPI?.auth) {
        await window.electronAPI.auth.logout();
      }
      onLogout();
    } catch (err) {
      console.error("[AuthenticatedPlaceholder] Logout error:", err);
      onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Application Navigation */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          <SoftlabLogo size="sm" showTagline={false} />
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 flex items-center gap-2">
              SoftLab Global LMS
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Session Active
              </span>
            </h1>
            <p className="text-xs text-slate-500">Authenticated Desktop Workspace</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-900">{user.name}</p>
            <p className="text-[11px] text-slate-500">{user.email}</p>
          </div>
          <button
            onClick={handleLogoutClick}
            disabled={loggingOut}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
          </button>
        </div>
      </header>

      {/* Main Validation Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-8 space-y-8">
        {/* Welcome Card */}
        <section className="relative overflow-hidden rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white p-8 shadow-sm">
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-semibold shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5" /> Authentication Verified
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome to SoftLab Global LMS
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              You are securely signed in to the Windows Desktop Application. The session refresh token
              is encrypted with Windows DPAPI via Electron safeStorage and persisted locally in the
              operating system&apos;s protected user credentials store.
            </p>
          </div>
        </section>

        {/* Authenticated Identity Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: User Identity */}
          <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">User Identity</span>
              <User className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-base font-bold text-slate-900 truncate" title={user.name}>
              {user.name}
            </div>
            <p className="text-xs text-slate-500 truncate" title={user.email}>
              {user.email}
            </p>
          </div>

          {/* Card 2: Role Authorization */}
          <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Role</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-base font-bold text-emerald-700 uppercase tracking-wide">
              {user.roleCode}
            </div>
            <p className="text-xs text-slate-500">Server-Authoritative RBAC</p>
          </div>

          {/* Card 3: Platform Architecture */}
          <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Platform</span>
              <Monitor className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-base font-bold text-slate-900">
              WINDOWS (Desktop)
            </div>
            <p className="text-xs text-slate-500">Native Windows x64</p>
          </div>

          {/* Card 4: Session Status */}
          <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Session State</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-base font-bold text-emerald-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              Active
            </div>
            <p className="text-xs text-slate-500">Single-Flight Refresh Ready</p>
          </div>
        </div>

        {/* Security & Token Architecture Confirmation */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Active Security Guardrails
            </h3>
            <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              DPAPI Protected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                <Key className="w-4 h-4" />
                <span>Memory-Only Access Token</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Short-lived JWT access token is stored exclusively in process memory. Never persisted to disk or browser storage.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                <HardDrive className="w-4 h-4" />
                <span>Windows DPAPI Refresh Token</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Refresh token is encrypted by Electron safeStorage using current user Windows DPAPI credentials.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                <Cpu className="w-4 h-4" />
                <span>Persistent Device Identity</span>
              </div>
              <p className="text-[11px] text-slate-500 truncate" title={deviceId}>
                ID: {deviceId}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-2.5 flex items-center justify-between text-xs text-slate-500">
        <div>SoftLab Global LMS • Windows Native Authenticated Workspace</div>
        <div>Electron 32 • React 18 • TypeScript 5</div>
      </footer>
    </div>
  );
}
