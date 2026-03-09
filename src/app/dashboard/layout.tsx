"use client";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SidebarNav } from "@/components/dashboard/SidebarNav";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950">
        <div className="w-16 h-16 border-4 border-primary border-t-secondary rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">Initializing BSIhub...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar is hidden on mobile via CSS classes inside SidebarNav */}
      <SidebarNav activeTab="overview" onTabChange={() => {}} /> 
      <div className="flex-1 flex flex-col md:ml-64 relative">
        {children}
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </AuthProvider>
  );
}
