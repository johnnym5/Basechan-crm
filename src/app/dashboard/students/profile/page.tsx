"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useStudents } from "@/hooks/useStudents";
import { useActivities } from "@/hooks/useActivities";
import { useTasks } from "@/hooks/useTasks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Calendar, 
  Clock,
  Plus,
  Globe,
  Briefcase,
  ShieldCheck,
  Building2,
  Zap,
  CheckCircle2,
  FileSearch
} from "lucide-react";
import Link from "next/link";
import { StudentTimeline } from "@/components/students/StudentTimeline";
import { StudentNotes } from "@/components/students/StudentNotes";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentApplications } from "@/components/students/StudentApplications";
import { formatDateSafe } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PIPELINE_STAGES = ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled', 'Graduated'];

function StudentProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  
  const { students, updateStudent, loading: studentLoading } = useStudents();
  const { activities, logActivity } = useActivities(id || "");
  const { tasks } = useTasks(id || "");
  const [student, setStudent] = useState<any>(null);

  useEffect(() => {
    if (id && students.length > 0) {
      const found = students.find(s => s.id === id);
      if (found) setStudent(found);
    }
  }, [students, id]);

  const interactionVelocity = useMemo(() => {
    if (!activities.length) return "Low";
    const recent = activities.filter(a => Date.now() - a.timestamp < 7 * 24 * 60 * 60 * 1000);
    if (recent.length > 5) return "High";
    if (recent.length > 2) return "Active";
    return "Stale";
  }, [activities]);

  const handleStatusChange = async (newStatus: string) => {
    if (!id) return;
    await updateStudent(id, { status: newStatus as any });
  };

  if (!id) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
        <p className="text-slate-500 font-bold uppercase tracking-widest">No Dossier ID Provided</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/students">Return to Registry</Link>
        </Button>
      </div>
    );
  }

  if (studentLoading || !student) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-muted-foreground font-bold uppercase tracking-[0.2em]">Accessing Dossier...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full shrink-0">
            <Link href="/dashboard/students">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-tighter text-slate-900 truncate">{student.name}</h1>
              <Select value={student.status} onValueChange={handleStatusChange}>
                <SelectTrigger className="h-7 w-32 text-[9px] font-black uppercase bg-primary/10 text-primary border-none shadow-none focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PIPELINE_STAGES.map(s => (
                    <SelectItem key={s} value={s} className="text-[9px] font-black uppercase">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">ID Reference: {student.id.slice(0, 8)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" className="flex-1 sm:flex-none gap-2 text-[10px] font-black uppercase tracking-widest" asChild>
            <a href={`mailto:${student.email}`}>
              <Mail className="w-3.5 h-3.5" />
              Email
            </a>
          </Button>
          <Button className="flex-1 sm:flex-none gap-2 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20">
            <Plus className="w-3.5 h-3.5" />
            Log Activity
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
          <Card className="border-none shadow-sm overflow-hidden">
            <div className="h-1.5 bg-primary"></div>
            <CardHeader className="pb-3 px-6 bg-slate-50/50 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Interaction Velocity</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Zap className={cn("w-5 h-5", 
                    interactionVelocity === 'High' ? 'text-amber-500' : 
                    interactionVelocity === 'Active' ? 'text-green-500' : 'text-slate-300'
                  )} />
                  <span className="text-lg font-black uppercase">{interactionVelocity}</span>
                </div>
                <Badge variant="outline" className="text-[8px] font-black uppercase">{activities.length} Total Logs</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="pb-3 px-6 bg-slate-50/50 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Contact & Region</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 border flex items-center justify-center text-slate-400 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Email Address</p>
                  <p className="text-sm font-bold text-slate-900 truncate">{student.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 border flex items-center justify-center text-slate-400 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Phone Contact</p>
                  <p className="text-sm font-bold text-slate-900">{student.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 border flex items-center justify-center text-slate-400 shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Country</p>
                  <p className="text-sm font-bold text-slate-900">{student.country}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="pb-3 px-6 bg-slate-50/50 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Academic Primary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">University</p>
                  <p className="text-sm font-black text-slate-900">{student.university || "TBD"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 border flex items-center justify-center text-slate-400 shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Program / Course</p>
                  <p className="text-sm font-bold text-slate-900">{student.program || student.course}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 border flex items-center justify-center text-slate-400 shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Target Intake</p>
                  <p className="text-sm font-bold text-slate-900">{student.intake}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 order-1 lg:order-2">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 overflow-x-auto scrollbar-hide">
              <TabsTrigger value="overview" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Overview</TabsTrigger>
              <TabsTrigger value="applications" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Applications ({student.applications?.length || 0})</TabsTrigger>
              <TabsTrigger value="timeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Timeline</TabsTrigger>
              <TabsTrigger value="messages" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Messages</TabsTrigger>
              <TabsTrigger value="documents" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Documents</TabsTrigger>
              <TabsTrigger value="notes" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Notes</TabsTrigger>
              <TabsTrigger value="tasks" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Tasks ({tasks.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6 mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-none shadow-sm">
                  <CardHeader className="pb-2 bg-slate-50/50 border-b px-6 py-3">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400">Application Snapshot</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    {(student.applications || []).slice(0, 3).map((app: any) => (
                      <div key={app.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-primary" />
                          <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{app.university}</span>
                        </div>
                        <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-100">{app.status}</Badge>
                      </div>
                    ))}
                    {(student.applications?.length || 0) === 0 && <p className="text-[10px] text-slate-400 italic">No applications recorded.</p>}
                  </CardContent>
                </Card>
                <Card className="border-none shadow-sm">
                  <CardHeader className="pb-2 bg-slate-50/50 border-b px-6 py-3">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400">Critical Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3">
                    {tasks.filter(t => t.status === 'Pending').length > 0 ? (
                      tasks.filter(t => t.status === 'Pending').map(task => (
                        <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className={cn("w-1.5 h-8 rounded-full", task.priority === 'High' ? 'bg-red-500' : 'bg-primary/40')} />
                          <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-bold text-slate-800 truncate">{task.title}</p>
                            <p className="text-[9px] text-muted-foreground font-black uppercase mt-0.5">{formatDateSafe(task.dueDate, 'MMM d')}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10">
                        <CheckCircle2 className="w-10 h-10 text-slate-100 mx-auto mb-2" />
                        <p className="text-[10px] text-slate-400 font-black uppercase">No active items.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="applications" className="mt-0">
              <StudentApplications studentId={id} applications={student.applications || []} />
            </TabsContent>

            <TabsContent value="timeline" className="mt-0">
              <StudentTimeline activities={activities} onLogActivity={(type, content) => logActivity({ studentId: id, type, content })} />
            </TabsContent>

            <TabsContent value="messages" className="mt-0">
              <StudentChat studentId={id} />
            </TabsContent>

            <TabsContent value="documents" className="mt-0">
              <StudentDocuments studentId={id} />
            </TabsContent>

            <TabsContent value="notes" className="mt-0">
              <StudentNotes studentId={id} />
            </TabsContent>

            <TabsContent value="tasks" className="mt-0">
               <Card className="border-none shadow-sm overflow-hidden">
                 <CardContent className="p-0">
                   <div className="divide-y">
                     {tasks.map(task => (
                       <div key={task.id} className="flex items-center justify-between p-5 hover:bg-slate-50 transition-colors">
                         <div className="flex items-center gap-4">
                            <div className={cn("w-2 h-10 rounded-full", 
                              task.status === 'Completed' ? 'bg-green-500' : 
                              task.priority === 'High' ? 'bg-red-500' : 'bg-primary/20'
                            )} />
                            <div>
                              <p className={cn("text-sm font-black", task.status === 'Completed' ? 'text-slate-400 line-through' : 'text-slate-900')}>
                                {task.title}
                              </p>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Due: {formatDateSafe(task.dueDate, 'MMM d, yyyy')}</span>
                                <Badge variant="outline" className="text-[7px] font-black uppercase h-4 px-1.5">{task.priority}</Badge>
                              </div>
                            </div>
                         </div>
                         <Badge className={cn("text-[8px] font-black uppercase", task.status === 'Completed' ? 'bg-slate-100 text-slate-500' : 'bg-primary/10 text-primary')}>
                           {task.status}
                         </Badge>
                       </div>
                     ))}
                   </div>
                 </CardContent>
               </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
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
