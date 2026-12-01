import React from "react";
import { Loader2, User } from "lucide-react";

export function StudentProfileUnavailable({ loading = false }: { loading?: boolean }) {
  if (loading) {
    return <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-slate-500" role="status">
      <Loader2 className="size-4 animate-spin" />Loading your profile…
    </div>;
  }

  return <section className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center" role="status">
    <User className="mx-auto size-8 text-slate-400" />
    <h1 className="mt-3 text-lg font-semibold text-slate-900">Student profile not linked</h1>
    <p className="mt-2 text-sm text-slate-600">Your account is not linked to a student record yet. Please contact your adviser.</p>
  </section>;
}
