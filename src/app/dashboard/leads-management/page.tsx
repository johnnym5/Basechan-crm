"use client";

import { Suspense } from "react";
import { LeadsManagementDashboard } from "@/components/students/LeadsManagementDashboard";

export default function StudentsPage() {
  return (
    <div className="flex-1 w-full relative">
      <Suspense fallback={
        <div className="flex items-center justify-center h-[50vh]">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <LeadsManagementDashboard />
      </Suspense>
    </div>
  );
}
