"use client";

import { DashboardLayout } from "./DashboardLayout";

export function AppShell({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
