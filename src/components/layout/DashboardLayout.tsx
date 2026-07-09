"use client";

import { Suspense, useState } from "react";
import { NavigationDrawer, NavigationDrawerMenuButton } from "./NavigationDrawer";
import { Topbar } from "./Topbar";
import { MaterialErrorBoundary } from "@/components/resilience/MaterialErrorBoundary";
import { MaterialSkeleton } from "@/components/resilience/MaterialSkeleton";
import { OfflineIndicator } from "@/components/resilience/OfflineIndicator";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F2FA] text-slate-950">
      <MaterialErrorBoundary moduleName="Navigation drawer">
        <Suspense fallback={<div className="hidden h-screen w-[304px] bg-[#FFFBFE] lg:block" />}>
          <NavigationDrawer mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
        </Suspense>
      </MaterialErrorBoundary>

      <div className="min-w-0 lg:pl-[304px]">
        <div className="sticky top-0 z-30 border-b border-[#E7E0EC] bg-[#F7F2FA]/95 backdrop-blur">
          <div className="flex min-h-16 items-center gap-2 px-3 lg:hidden">
            <NavigationDrawerMenuButton onClick={() => setMobileOpen(true)} />
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-950">
                Basechan CRM
              </p>
              <p className="text-xs text-slate-500">Navigation drawer</p>
            </div>
          </div>
          <MaterialErrorBoundary moduleName="Top navigation">
            <Suspense fallback={<div className="h-20 bg-[#FFFBFE]" />}>
              <Topbar />
            </Suspense>
          </MaterialErrorBoundary>
        </div>

        <main className="h-[calc(100vh-5rem)] overflow-y-auto px-4 py-5 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <MaterialErrorBoundary moduleName="Dashboard workspace">
              <Suspense fallback={<MaterialSkeleton />}>{children}</Suspense>
            </MaterialErrorBoundary>
          </div>
        </main>
      </div>
      <OfflineIndicator />
    </div>
  );
}
