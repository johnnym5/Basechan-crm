
"use client";

import { useAuth } from "@/context/AuthContext";
import { useLinkedPortalStudents } from "@/hooks/useLinkedPortalStudents";
import { ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudentDocumentsWorkspace } from "@/components/student-portal/StudentDocumentsWorkspace";
import Link from "next/link";
import { getDocumentsPageMode } from "@/lib/student-portal/documents";
import { PortalStudentPicker } from "@/components/student-portal/PortalStudentPicker";

function StudentDocumentsPage() {
  const { linkedStudents, student: studentRecord, selectedStudentId, setSelectedStudentId, loading: studentsLoading } = useLinkedPortalStudents();

  const mode = getDocumentsPageMode({ isStudent: true, loading: studentsLoading, hasStudent: Boolean(studentRecord) });

  if (mode === "loading") {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Synchronizing Vault...</p>
      </div>
    );
  }

  if (mode === "unlinked") {
    return (
      <div className="h-[70vh] flex items-center justify-center text-center p-4">
        <div className="max-w-md space-y-4">
          <ShieldCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h2 className="text-xl font-bold">Secure Record Not Initialized</h2>
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">Your identity record does not have a linked document registry.</p>
          <Button asChild variant="outline" className="mt-4 font-black uppercase text-[10px] tracking-widest">
            <Link href="/dashboard">Return to Hub</Link>
          </Button>
        </div>
      </div>
    );
  }

  return studentRecord ? <div className="space-y-4"><PortalStudentPicker students={linkedStudents} value={selectedStudentId} onChange={setSelectedStudentId} /><StudentDocumentsWorkspace student={studentRecord} /></div> : null;
}

function StaffDocumentsLanding() {
  return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center">
    <ShieldCheck className="mx-auto size-8 text-slate-400" />
    <h1 className="mt-3 text-lg font-semibold text-slate-900">Student document records</h1>
    <p className="mt-2 text-sm text-slate-600">Open a student profile to review and manage its documents.</p>
    <Button asChild variant="outline" className="mt-4 rounded-lg">
      <Link href="/dashboard/students">Open students</Link>
    </Button>
  </div>;
}

export default function MyDocumentsPage() {
  const { trustedIdentity } = useAuth();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";
  const mode = getDocumentsPageMode({ isStudent: isPortalUser, loading: false, hasStudent: false });

  if (mode === "staff") return <StaffDocumentsLanding />;
  return <StudentDocumentsPage />;
}

