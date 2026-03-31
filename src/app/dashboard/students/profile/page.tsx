"use client";

import { Suspense, useState, useEffect } from "react";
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
  Building2
} from "lucide-react";
import Link from "next/link";
import { StudentTimeline } from "@/components/students/StudentTimeline";
import { StudentNotes } from "@/components/students/StudentNotes";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentChat } from "@/components/students/StudentChat";
import { formatDateSafe } from "@/lib/utils";

function StudentProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  
  const { students, loading: studentLoading } = useStudents();
  const { activities, logActivity } = useActivities(id || "");
  const { tasks } = useTasks(id || "");
  const [student, setStudent] = useState<any>(null);

  useEffect(() => {
    if (id && students.length > 0) {
      const found = students.find(s => s.id === id);
      if (found) setStudent(found);
    }
  }, [students, id]);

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full shrink-0">
            <Link href="/dashboard/students">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 truncate">{student.name}</h1>
              <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-100 uppercase text-[10px] font-bold tracking-wider shrink-0">
                {student.status}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide">ID Reference: {student.id.slice(0, 8)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" className="flex-1 sm:flex-none gap-2 text-xs font-bold uppercase">
            <Mail className="w-3.5 h-3.5" />
            Email
          </Button>
          <Button className="flex-1 sm:flex-none gap-2 text-xs font-bold uppercase">
            <Plus className="w-3.5 h-3.5" />
            Log Activity
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <div className="h-2 bg-primary"></div>
            <CardHeader className="pb-3 px-4 sm:px-6">
              <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Contact & Region</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Email Address</p>
                  <p className="text-sm font-medium truncate">{student.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Phone Number</p>
                  <p className="text-sm font-medium">{student.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Country</p>
                  <p className="text-sm font-medium">{student.country}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3 px-4 sm:px-6">
              <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Academic Dossier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">University</p>
                  <p className="text-sm font-bold text-slate-900">{student.university || "TBD"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Program / Course</p>
                  <p className="text-sm font-bold text-slate-900">{student.program || student.course}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Intake</p>
                  <p className="text-sm font-bold text-slate-900">{student.intake}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 order-1 lg:order-2">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 overflow-x-auto scrollbar-hide">
              <TabsTrigger value="overview" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Overview</TabsTrigger>
              <TabsTrigger value="timeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Timeline</TabsTrigger>
              <TabsTrigger value="messages" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Messages</TabsTrigger>
              <TabsTrigger value="documents" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Documents</TabsTrigger>
              <TabsTrigger value="notes" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Notes</TabsTrigger>
              <TabsTrigger value="tasks" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Tasks ({tasks.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6 mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Recent Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <StudentTimeline activities={activities.slice(0, 3)} compact />
                  </CardContent>
                </Card>
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Active Tasks</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {tasks.filter(t => t.status === 'Pending').length > 0 ? (
                      tasks.filter(t => t.status === 'Pending').map(task => (
                        <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                          <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                          <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-bold text-slate-800 truncate">{task.title}</p>
                            <p className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5">{formatDateSafe(task.dueDate, 'MMM d')}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-[10px] text-muted-foreground font-bold uppercase">No active tasks.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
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
               <Card className="border-slate-200 shadow-sm">
                 <CardContent className="pt-6 px-4 sm:px-6">
                   <div className="space-y-4">
                     {tasks.map(task => (
                       <div key={task.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-slate-50 transition-colors">
                         <div className="flex items-center gap-4">
                            <Badge variant={task.status === 'Completed' ? 'secondary' : 'outline'} className="text-[10px] font-bold uppercase tracking-tighter px-2">
                              {task.status}
                            </Badge>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{task.title}</p>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Due: {formatDateSafe(task.dueDate, 'MMM d, yyyy')}</span>
                              </div>
                            </div>
                         </div>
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