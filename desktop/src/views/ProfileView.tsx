import { useEffect, useState } from "react";
import {
  GraduationCap,
  Mail,
  AlertCircle,
  RefreshCw,
  Building2,
  Award,
} from "lucide-react";
import { learningApi } from "../api/learning";
import { StudentProfileData } from "../types/learning";
import { UserProfile } from "../types/electron";

interface ProfileViewProps {
  user: UserProfile;
}

export function ProfileView({ user }: ProfileViewProps) {
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setError(null);
      const res = await learningApi.getMyIdCard();
      setProfile(res);
    } catch (err: any) {
      console.warn("[ProfileView] Could not fetch detailed student card:", err);
      // Non-fatal fallback: display in-memory user information
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProfile();
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading student profile card...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight sm:text-3xl">
            Student Academic Profile
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Registered credentials and verified institutional enrollment identity.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium transition-colors shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-800 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Profile ID Card matching Web LMS */}
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-black shadow-xs shrink-0 ring-2 ring-emerald-200">
            {user.firstName ? user.firstName[0] : user.name[0]}
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900 truncate">{user.name}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                Active Student
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{user.email}</span>
            </p>
            {profile?.studentId && (
              <p className="text-xs text-emerald-700 font-mono font-medium">
                Student ID: {profile.studentId}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-6 border-t border-slate-100">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              Assigned Role
            </span>
            <p className="text-sm font-bold text-slate-900 uppercase">{user.roleCode}</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              Campus / Center
            </span>
            <p className="text-sm font-bold text-slate-900 truncate">
              {profile?.center || "SoftLab Global Prayagraj Center"}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
              Highest Qualification
            </span>
            <p className="text-sm font-bold text-slate-900 truncate">
              {profile?.highestDegree || "Academic Program Track"}
            </p>
          </div>
        </div>
      </div>

      {/* Institutional Enrollments */}
      {profile?.enrollments && profile.enrollments.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>Registered Batches & Programs</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.enrollments.map((enr) => (
              <div
                key={enr.id}
                className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-1"
              >
                <h5 className="text-sm font-bold text-slate-900">{enr.course.title}</h5>
                {enr.batch && (
                  <p className="text-xs text-slate-500">
                    Batch: {enr.batch.name} ({enr.batch.code})
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
