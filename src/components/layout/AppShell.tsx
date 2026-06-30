"use client";

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Suspense } from 'react';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen w-full flex overflow-x-hidden">
      <Suspense fallback={<div className="w-20 sidebar-dark" />}>
        <Sidebar />
      </Suspense>
      <div className="flex flex-col flex-1 min-w-0 transition-all duration-300 md:pl-20 group-hover:md:pl-20">
        <Suspense fallback={<div className="h-20 border-b border-border/20 backdrop-blur-md bg-white/5" />}>
          <Topbar />
        </Suspense>
        <main className="w-full overflow-y-auto px-4 py-6 md:px-8 md:py-8 lg:px-10 h-[calc(100vh-5rem)] scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
          <div className="mx-auto w-full max-w-[1600px] h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
