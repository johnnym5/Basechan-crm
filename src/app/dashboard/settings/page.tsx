"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { AdminCenterLayout } from "@/components/settings/admin-center/AdminCenterLayout";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F2FA]">
        <div className="rounded-[28px] bg-[#FFFBFE] px-6 py-5 ring-1 ring-[#E7E0EC]">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#4F378B]" />
          <p className="mt-3 text-sm font-medium text-slate-500">Loading admin center</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F2FA] px-6">
        <div className="max-w-md rounded-[32px] bg-[#FFFBFE] p-8 text-center ring-1 ring-[#E7E0EC]">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[22px] bg-[#EADDFF] text-[#4F378B]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Admin access required
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Settings & Admin Center is only available to administrators and super administrators.
          </p>
        </div>
      </div>
    );
  }

  return <AdminCenterLayout />;
}
