"use client";

import { use, useState, useEffect } from "react";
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
  FileText, 
  Clock,
  Plus,
  MessageSquare,
  User
} from "lucide-react";
import Link from "next/link";
import { StudentTimeline } from "@/components/students/StudentTimeline";
import { StudentNotes } from "@/components/students/StudentNotes";
import { format } from "date-fns";

export default function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { students, loading: studentLoading } = useStudents();
  const { activities, loading: activityLoading, logActivity } = useActivities(id);
  const { tasks, loading: tasksLoading } = useTasks(id);
  const [student, setStudent] = useState<any>(null);

  useEffect(() => {
    if (students.length > 0) {
      const found = students.find(s => s.id === id);
      if (found) setStudent(found);
    }
  }, [students, id]);

  if (studentLoading || !student) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest">Accessing Dossier...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/dashboard/students">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{student.name}</h1>
              <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-100 uppercase text-[10px] font-bold tracking-wider">
                {student.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground font-medium">Student ID: {student.id.slice(0, 8)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Mail className="w-4 h-4" />
            Send Email
          </Button>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Log Activity
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Contact & Identity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-slate-500" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs text-muted-foreground">Email Address</p>
                  <p className="text-sm font-medium truncate">{student.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Phone className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone Number</p>
                  <p className="text-sm font-medium">{student.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-sm font-medium">{format(student.updatedAt, 'MMM d, yyyy')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Academic Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Program of Study</p>
                  <p className="text-sm font-bold text-slate-900">{student.program}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <User className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Assigned Advisor</p>
                  <p className="text-sm font-medium text-slate-900">Admin User</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-6">
              <TabsTrigger value="overview" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest transition-all">Overview</TabsTrigger>
              <TabsTrigger value="timeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest transition-all">Activity Timeline</TabsTrigger>
              <TabsTrigger value="notes" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest transition-all">Notes</TabsTrigger>
              <TabsTrigger value="tasks" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest transition-all">Tasks ({tasks.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6 mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-slate-200">
                  <CardHeader>
                    <CardTitle className="text-sm">Recent Interactions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <StudentTimeline activities={activities.slice(0, 3)} compact />
                  </CardContent>
                </Card>
                <Card className="border-slate-200">
                  <CardHeader>
                    <CardTitle className="text-sm">Active Tasks</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {tasks.filter(t => t.status === 'Pending').length > 0 ? (
                      tasks.filter(t => t.status === 'Pending').map(task => (
                        <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <div className="flex-1">
                            <p className="text-xs font-bold text-slate-800">{task.title}</p>
                            <p className="text-[10px] text-muted-foreground">{format(task.dueDate, 'MMM d')}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No pending tasks.</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-0">
              <StudentTimeline activities={activities} onLogActivity={(type, content) => logActivity({ studentId: id, type, content })} />
            </TabsContent>

            <TabsContent value="notes" className="mt-0">
              <StudentNotes studentId={id} />
            </TabsContent>

            <TabsContent value="tasks" className="mt-0">
               <Card className="border-slate-200">
                 <CardContent className="pt-6">
                   <div className="space-y-4">
                     {tasks.map(task => (
                       <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50 transition-colors">
                         <div className="flex items-center gap-3">
                            <Badge variant={task.status === 'Completed' ? 'secondary' : 'outline'} className="text-[9px] uppercase">
                              {task.status}
                            </Badge>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{task.title}</p>
                              <p className="text-xs text-muted-foreground">Due: {format(task.dueDate, 'MMM d, yyyy')}</p>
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
