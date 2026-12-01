"use client";

import { useAuth } from "@/context/AuthContext";
import { InformationDashboard } from "@/components/dashboard/InformationDashboard";
import { StudentPortalDashboard } from "@/components/student-portal/StudentPortalDashboard";

export default function DashboardPage() {
  const { trustedIdentity, loading, accessState } = useAuth();

  if (loading || accessState === "claimsLoading") {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">Loading your workspace…</div>;
  }
  if (accessState !== "ready" || !trustedIdentity) {
    return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><h1 className="text-lg font-semibold text-slate-900">Workspace unavailable</h1><p className="mt-2 text-sm text-slate-600">Sign in with an active CRM account to continue.</p></div>;
  }
  const isPortalUser = trustedIdentity.role === "student" || trustedIdentity.role === "parent";

  return (
    <div className="w-full relative">
      {isPortalUser ? <StudentPortalDashboard /> : <InformationDashboard />}
    </div>
  );
}
