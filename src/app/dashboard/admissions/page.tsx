"use client";

import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useMemo } from "react";
import { AdmissionsDashboard } from "@/components/admissions/AdmissionsDashboard";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Building2, 
  GraduationCap, 
  CheckCircle2, 
  Clock, 
  FileText,
  Loader2,
  LayoutGrid
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApplicationsTabContent as StudentApplications } from "@/components/students/profile/tabs/ApplicationsTabContent";
import Link from "next/link";

/**
 * Student Application Management Portal
 */
export default function MyApplicationsPage() {
  const { profile, isStudent } = useAuth();
  const { students, loading: studentsLoading } = useStudents();

  const studentRecord = useMemo(() => {
    if (!profile) return null;
    return students.find(s => s.email?.toLowerCase() === profile.email?.toLowerCase());
  }, [profile, students]);

  if (studentsLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Loading Applications...</p>
      </div>
    );
  }

  if (!isStudent) {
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

  const apps = studentRecord.applications || [];
  const offerCount = apps.filter(a => a.status?.includes('Offer')).length;
  const successRate = apps.length > 0 ? Math.round((offerCount / apps.length) * 100) : 0;

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <LayoutGrid className="w-7 h-7 text-primary" />
            My Applications
          </h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Real-time tracking of institutional admission paths.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-card text-primary border-primary/20 h-9 px-4 font-black uppercase text-[10px] tracking-widest gap-2">
            <Clock className="w-3.5 h-3.5" /> 
            Admissions Cycle: {studentRecord.intake || 'Active'}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <StudentApplications student={studentRecord} />
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <GraduationCap className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Admission Pulse</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-2xl font-black uppercase">Offers</span>
                  <span className="text-xs font-black text-primary">{successRate}% Yield</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${successRate}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <div>
                  <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Total Paths</p>
                  <p className="text-xl font-black">{apps.length}</p>
                </div>
                <div>
                  <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Offers Rec.</p>
                  <p className="text-xl font-black text-green-400">{offerCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b py-3 px-6">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <FileText className="w-3.5 h-3.5" />
                Next Milestone
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-blue-900 leading-tight">Accept your offer</p>
                  <p className="text-[9px] font-bold text-blue-700 uppercase mt-1 leading-relaxed">
                    Review institutional conditions and finalize your acceptance to trigger the visa protocol.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
