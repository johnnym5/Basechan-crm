"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useStudents } from "@/hooks/useStudents";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, Mail, Phone, MapPin, Building2, LayoutGrid, Trash2, Edit, X
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

import { StudentTimeline } from "@/components/students/StudentTimeline";
import { StudentNotes } from "@/components/students/StudentNotes";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentTasks } from "@/components/students/StudentTasks";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentApplications } from "@/components/students/StudentApplications";
import { DocumentChecklist } from "@/components/students/DocumentChecklist";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import { TrackingHub } from "@/components/students/TrackingHub";
import { useActivities } from "@/hooks/useActivities";

function StudentProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  
  const { students, deleteStudent, loading: studentLoading } = useStudents();
  const { activities, logActivity } = useActivities(id || "");
  
  const [student, setStudent] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);

  const tabs = [
    { id: 'overview', label: 'Metadata' },
    { id: 'tracking', label: 'Access Control' },
    { id: 'applications', label: 'Applications' },
    { id: 'documents', label: 'Vault' },
    { id: 'notes', label: 'Notes' },
    { id: 'tasks', label: 'Directives' },
    { id: 'chat', label: 'Messaging' },
    { id: 'timeline', label: 'History' }
  ];

  useEffect(() => {
    if (id && students.length > 0) {
      const found = students.find(s => s.id === id);
      if (found) setStudent(found);
    }
  }, [students, id]);

  const handlePurge = async () => {
    if (!id) return;
    if (!confirm("CRITICAL: Permanent removal of this Profile from the registry? This cannot be undone.")) return;
    await deleteStudent(id);
    router.replace('/dashboard/students');
  };

  if (!id || (studentLoading === false && !student)) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
        <p className="text-slate-500 font-black uppercase tracking-widest text-xs">No Student Identified</p>
        <Button asChild variant="outline" className="font-black uppercase text-[10px] h-10 px-6">
          <Link href="/dashboard/students">Return to Student List</Link>
        </Button>
      </div>
    );
  }

  if (studentLoading || !student) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    if (['Lead', 'New'].includes(status)) return 'bg-blue-500/20 text-blue-700 dark:text-blue-300';
    if (['Contacted', 'Reviewing'].includes(status)) return 'bg-blue-600/20 text-blue-800 dark:text-blue-300';
    if (['Applied'].includes(status)) return 'bg-amber-500/20 text-amber-700 dark:text-amber-300';
    if (['Accepted', 'Converted'].includes(status)) return 'bg-green-600/20 text-green-700 dark:text-green-300';
    if (['Enrolled'].includes(status)) return 'bg-purple-600/20 text-purple-700 dark:text-purple-300';
    return 'bg-slate-500/20 text-slate-700 dark:text-slate-300';
  };

  const activeTabId = tabs[tabIndex].id;

  const financialMetrics = (() => {
    const required = student.pofRequired || 0;
    const current = student.pofCurrent || 0;
    const deficit = Math.max(required - current, 0);
    const coverage = required > 0 ? Math.min(Math.round((current / required) * 100), 100) : 0;
    return { required, current, deficit, coverage };
  })();

  const renderOverview = () => (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col items-center text-center mt-2">
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-primary/50 flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-primary/20 mb-4 ring-4 ring-white/50 dark:ring-white/10">
          {(student.name || "U").slice(0, 2).toUpperCase()}
        </div>
        
        <h2 className="text-2xl font-black uppercase tracking-tight text-foreground">{student.name}</h2>
        
        <div className="flex gap-2 mt-3">
          <Badge className={cn("font-black uppercase text-[10px] px-3 py-1 border border-white/20 backdrop-blur-md shadow-sm", getStatusColor(student.status))}>
            {student.status}
          </Badge>
          <Badge variant="outline" className="font-black uppercase text-[10px] px-3 py-1 bg-white/40 dark:bg-white/5 border-white/40 dark:border-white/20 text-foreground backdrop-blur-md shadow-sm">
            {student.businessModel === 'B2B' ? 'Partner Lead' : 'Direct (B2C)'}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
        <div className="bg-white/50 dark:bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/40 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-300 shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Email Address</p>
              <p className="text-sm font-bold text-foreground truncate">{student.email || "N/A"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-600 dark:text-green-300 shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Phone Number</p>
              <p className="text-sm font-bold text-foreground truncate">{student.phone || "N/A"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-300 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Location</p>
              <p className="text-sm font-bold text-foreground truncate">{student.country || "N/A"}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/50 dark:bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/40 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-300 shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Institution</p>
              <p className="text-sm font-bold text-foreground truncate">{student.university || "TBD"}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-600 dark:text-pink-300 shrink-0">
              <LayoutGrid className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Programme</p>
              <p className="text-sm font-bold text-foreground truncate">{student.program || "TBD"}</p>
            </div>
          </div>

          {financialMetrics && (
            <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/10 mt-2 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[9px] font-black uppercase text-muted-foreground">Financial Coverage</span>
                <span className="text-[9px] font-black text-foreground">{financialMetrics.coverage}%</span>
              </div>
              <Progress value={financialMetrics.coverage} className="h-1.5 bg-black/5 dark:bg-white/10 [&>div]:bg-primary" />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-[85vh] w-full max-w-5xl mx-auto p-4 sm:p-6 overflow-hidden rounded-[2.5rem]">
      {/* Blurred background blobs for glassmorphism */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[100px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/20 blur-[100px] rounded-full" />
        <div className="absolute top-[40%] right-[-10%] w-[30%] h-[30%] bg-purple-500/20 blur-[100px] rounded-full" />
      </div>
      
      {/* Main Glass Panel */}
      <div className="bg-white/60 dark:bg-slate-900/50 backdrop-blur-3xl border border-white/60 dark:border-white/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl flex flex-col h-full min-h-[70vh]">
        
        <div className="flex justify-between items-center mb-6">
          <Button variant="ghost" size="icon" asChild className="rounded-full bg-white/40 dark:bg-white/10 hover:bg-white/60 dark:hover:bg-white/20 shadow-sm border border-white/40 dark:border-white/10 text-foreground transition-all">
            <Link href="/dashboard/students">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div className="flex gap-2">
            <Button 
              className="font-black uppercase tracking-widest gap-2 bg-primary text-primary-foreground shadow-lg h-10 px-4 rounded-xl"
              onClick={() => setIsEditOpen(true)}
            >
              <Edit className="w-4 h-4" /> Edit Profile
            </Button>
          </div>
        </div>

        {/* Tab Indicators */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((tab, idx) => (
            <button
              key={tab.id}
              onClick={() => setTabIndex(idx)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                tabIndex === idx 
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md scale-105 border border-slate-200 dark:border-slate-700" 
                  : "bg-white/40 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/10 border border-transparent"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Content Area */}
        <div className="flex-1">
          {activeTabId === 'overview' && renderOverview()}
          
          {activeTabId !== 'overview' && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-6 shadow-inner border border-white/40 dark:border-white/10">
              {activeTabId === 'tracking' && <TrackingHub studentId={student.id} agencyId={student.agencyId} />}
              {activeTabId === 'applications' && <StudentApplications student={student} />}
              {activeTabId === 'documents' && (
                <div className="space-y-6">
                  <DocumentChecklist studentName={student.name} />
                  <StudentDocuments studentId={student.id} />
                </div>
              )}
              {activeTabId === 'notes' && <StudentNotes studentId={student.id} />}
              {activeTabId === 'tasks' && <StudentTasks studentId={student.id} />}
              {activeTabId === 'chat' && <StudentChat studentId={student.id} />}
              {activeTabId === 'timeline' && (
                <StudentTimeline 
                  activities={activities} 
                  onLogActivity={(type, title, description) => logActivity({ studentId: student.id, type, title, description })} 
                />
              )}
            </div>
          )}
        </div>

      </div>

      <EditStudentDialog 
        student={student} 
        open={isEditOpen} 
        onOpenChange={setIsEditOpen} 
      />
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense fallback={
      <div className="h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <StudentProfileContent />
    </Suspense>
  );
}
