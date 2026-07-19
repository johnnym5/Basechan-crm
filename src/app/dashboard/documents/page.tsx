
"use client";

import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useMemo } from "react";
import { 
  ShieldCheck, 
  FileText, 
  Loader2,
  Clock,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DocumentChecklist } from "@/components/students/DocumentChecklist";
import { DocumentsTab as StudentDocuments } from "@/components/students/profile/tabs/DocumentsTab";
import { Button } from "@/components/ui/button";
import Link from "next/link";

/**
 * Student Document Vault Portal
 * Standalone page optimized for all devices.
 */
export default function MyDocumentsPage() {
  const { isStudent, profile } = useAuth();
  const { students, loading: studentsLoading } = useStudents();

  const studentRecord = useMemo(() => {
    if (!profile) return null;
    return students.find(s => s.email.toLowerCase() === profile.email.toLowerCase());
  }, [profile, students]);

  if (studentsLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Synchronizing Vault...</p>
      </div>
    );
  }

  if (!studentRecord) {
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

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-primary" />
            Document Vault
          </h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Authorized academic and identity asset registry.</p>
        </div>
        <Badge variant="outline" className="bg-card text-primary border-primary/20 h-9 px-4 font-black uppercase text-[10px] tracking-widest gap-2">
          <FileText className="w-3.5 h-3.5" />
          Encryption Record Active
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <DocumentChecklist studentName={studentRecord.name} />
          <StudentDocuments studentId={studentRecord.id} />
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-blue-50 border border-blue-100 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-blue-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Protocol Warning</span>
            </div>
            <p className="text-xs font-bold text-blue-900 uppercase leading-relaxed">
              Naming Standard Enforcement:
            </p>
            <p className="text-[10px] font-medium text-blue-700 uppercase leading-loose">
              All files are automatically renamed to "[Full Name] [Category].pdf" upon ingestion to maintain clinical filing standards for embassy and school audits.
            </p>
          </div>

          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-slate-600">
              <Clock className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Audit Schedule</span>
            </div>
            <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed">
              Personnel review uploaded assets within 24-48 business hours. You will receive a system broadcast once your credentials are verified.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

