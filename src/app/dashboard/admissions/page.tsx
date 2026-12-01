"use client";

import { useAuth } from "@/context/AuthContext";
import { AdmissionsDashboard } from "@/components/admissions/AdmissionsDashboard";
import { Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudentApplicationsWorkspace } from "@/components/student-portal/StudentApplicationsWorkspace";
import Link from "next/link";
import { PortalStudentPicker } from "@/components/student-portal/PortalStudentPicker";
import { useLinkedPortalStudents } from "@/hooks/useLinkedPortalStudents";

/**
 * Student Application Management Portal
 */
export default function MyApplicationsPage() {
  const { trustedIdentity } = useAuth();
  const { linkedStudents, student: studentRecord, selectedStudentId, setSelectedStudentId, loading: studentsLoading } = useLinkedPortalStudents();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";

  if (studentsLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Loading Applications...</p>
      </div>
    );
  }

  if (!isPortalUser) {
    return <AdmissionsDashboard />;
  }

  if (!studentRecord) {
    return (
      <div className="h-[70vh] flex items-center justify-center text-center p-4">
        <div className="max-w-md space-y-4">
          <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h2 className="text-xl font-bold">Registry Record Not Found</h2>
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">Your application Profile is not yet linked to this identity record.</p>
          <Button asChild variant="outline" className="mt-4 font-black uppercase text-[10px] tracking-widest">
            <Link href="/dashboard">Return to Hub</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <div className="space-y-4"><PortalStudentPicker students={linkedStudents} value={selectedStudentId} onChange={setSelectedStudentId} /><StudentApplicationsWorkspace student={studentRecord} /></div>;
}
