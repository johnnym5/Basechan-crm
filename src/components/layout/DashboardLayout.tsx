"use client";

import { Suspense, useState } from "react";
import { NavigationDrawer, NavigationDrawerMenuButton } from "./NavigationDrawer";
import { Topbar } from "./Topbar";
import { MaterialErrorBoundary } from "@/components/resilience/MaterialErrorBoundary";
import { MaterialSkeleton } from "@/components/resilience/MaterialSkeleton";
import { OfflineIndicator } from "@/components/resilience/OfflineIndicator";
import { useAuth } from "@/context/AuthContext";
import { StudentPortalShell } from "@/components/student-portal/StudentPortalShell";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { trustedIdentity } = useAuth();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";

  if (isPortalUser) {
    return <StudentPortalShell>
      <MaterialErrorBoundary moduleName="Student portal">
        <Suspense fallback={<MaterialSkeleton />}>{children}</Suspense>
      </MaterialErrorBoundary>
    </StudentPortalShell>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaterialErrorBoundary moduleName="Navigation drawer">
        <Suspense fallback={<div className="hidden h-screen w-[304px] bg-card lg:block" />}>
          <NavigationDrawer mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
        </Suspense>
      </MaterialErrorBoundary>

      <div className="min-w-0 lg:pl-[88px]">
        <div className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex min-h-16 items-center gap-2 px-3 lg:hidden">
            <NavigationDrawerMenuButton onClick={() => setMobileOpen(true)} />
            <div>
              <p className="text-sm font-semibold tracking-tight text-foreground">
                Basechan CRM
              </p>
              <p className="text-xs text-muted-foreground">Navigation drawer</p>
            </div>
          </div>
          <MaterialErrorBoundary moduleName="Top navigation">
            <Suspense fallback={<div className="h-20 bg-background" />}>
              <Topbar />
            </Suspense>
          </MaterialErrorBoundary>
        </div>

        <main className="h-[calc(100vh-5rem)] overflow-y-auto px-4 py-5 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent sm:px-6 lg:px-8">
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
