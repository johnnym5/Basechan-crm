"use client";

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen w-full flex bg-background overflow-x-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 transition-all duration-300 md:pl-20 group-hover:md:pl-20">
        <Topbar />
        <main className="flex-1 w-full overflow-y-auto px-4 py-6 md:px-8 md:py-8 lg:px-10">
          <div className="mx-auto w-full max-w-[1600px] h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
