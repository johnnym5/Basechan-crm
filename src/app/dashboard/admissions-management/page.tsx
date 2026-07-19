"use client";

import { Suspense } from "react";
import { ApplicationDashboard } from "@/components/applications/ApplicationDashboard";
import { useStudents } from "@/hooks/useStudents";
import { Loader2 } from "lucide-react";

function AdmissionsManagementContent() {
  const { students, loading } = useStudents();

  if (loading) {
    return (
      <div className="flex-1 w-full flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return <ApplicationDashboard students={students} />;
}

export default function AdmissionsManagementPage() {
  return (
    <div className="flex-1 w-full relative">
      <Suspense fallback={
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }>
        <AdmissionsManagementContent />
      </Suspense>
    </div>
  );
}
