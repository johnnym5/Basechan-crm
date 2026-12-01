
"use client";

import { useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { useStudents } from "@/hooks/useStudents";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  User, 
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";
import { formatDateSafe } from "@/lib/utils";
import { AddTaskDialog } from "@/components/tasks/AddTaskDialog";
import { cn } from "@/lib/utils";
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import { ContextMenuItem, ContextMenuSeparator, ContextMenuLabel } from "@/components/ui/context-menu";
import { useAuth } from "@/context/AuthContext";
import { StudentRemindersWorkspace } from "@/components/student-portal/StudentRemindersWorkspace";
import { canCreateTask, canDeleteTask, canUpdateTask } from "@/lib/security/task-access";
import { useToast } from "@/hooks/use-toast";
import { useLinkedPortalStudents } from "@/hooks/useLinkedPortalStudents";
import { PortalStudentPicker } from "@/components/student-portal/PortalStudentPicker";
import { isReminderOverdue } from "@/lib/student-portal/reminders";
import type { Task } from "@/lib/types";

/**
 * Task Management
 * High-density list of operational tasks and directives.
 */
function StaffTasksWorkspace() {
  const { tasks, loading, updateTask, deleteTask } = useTasks();
  const { students } = useStudents();
  const { trustedIdentity } = useAuth();
  const { toast } = useToast();
  const canCreate = !!trustedIdentity && canCreateTask(trustedIdentity);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Completed'>('All');

  const toggleTaskStatus = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    try {
      await updateTask(id, { status: task.status === "completed" ? "pending" : "completed" });
    } catch (error) {
      console.error("Failed to update task status:", error);
      toast({ variant: "destructive", title: "Task not updated", description: "This task could not be saved on this device." });
    }
  };

  const removeTask = async (id: string) => {
    try {
      await deleteTask(id);
    } catch (error) {
      console.error("Failed to delete task:", error);
      toast({ variant: "destructive", title: "Task not deleted", description: "You may not have permission to delete this task." });
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'All') return true;
    return task.status.toLowerCase() === filter.toLowerCase();
  });

  const getStudentName = (id: string) => {
    return students.find(s => s.id === id)?.name || "Unknown Student";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Tasks</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Operational Directives & Deadlines</p>
        </div>
        {canCreate && <Button onClick={() => { setEditingTask(null); setIsAddDialogOpen(true); }} className="gap-2 w-full sm:w-auto justify-center font-black uppercase tracking-widest text-[10px] h-11 shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" />
          Create Task
        </Button>}
      </div>

      <div className="flex items-center gap-2 border-b pb-4 overflow-x-auto scrollbar-hide">
        {(['All', 'Pending', 'Completed'] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter(f)}
            className="rounded-full px-6 shrink-0 text-[10px] font-black uppercase tracking-widest h-9"
          >
            {f}
          </Button>
        ))}
      </div>

      <div className="grid gap-3">
        {loading ? (
          <div className="h-32 flex items-center justify-center">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Loading Tasks...</span>
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-muted-foreground bg-muted/5">
            <CheckCircle2 className="w-12 h-12 mb-3 opacity-10" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              {filter === "Completed" ? "No completed tasks yet." : filter === "Pending" ? "No pending tasks." : "No tasks yet."}
            </p>
            {canCreate && <Button variant="link" className="mt-2 text-primary font-black uppercase text-[10px]" onClick={() => setIsAddDialogOpen(true)}>Create a new task</Button>}
          </div>
        ) : (
          filteredTasks.map((task) => (
            <ContextMenuActionWrapper
              key={task.id}
              content={
                <>
                  <ContextMenuLabel className="text-[10px] font-black uppercase">Task Options</ContextMenuLabel>
                  {trustedIdentity && canUpdateTask(task, trustedIdentity) && <ContextMenuItem onClick={() => { setIsAddDialogOpen(false); setEditingTask(task); }}>
                    <Pencil className="w-3.5 h-3.5 mr-2" /> Edit task
                  </ContextMenuItem>}
                  <ContextMenuItem onClick={() => void toggleTaskStatus(task.id)}>
                    <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Mark as {task.status === 'completed' ? 'Pending' : 'Completed'}
                  </ContextMenuItem>
                  {trustedIdentity && canDeleteTask(task, trustedIdentity) && <>
                    <ContextMenuSeparator />
                    <ContextMenuItem className="text-destructive" onClick={() => void removeTask(task.id)}>
                      <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Task
                    </ContextMenuItem>
                  </>}
                </>
              }
            >
              <Card className={cn(
                "group transition-all hover:shadow-xl border-none shadow-sm overflow-hidden relative",
                task.status === 'completed' ? "bg-slate-50 opacity-70" : "bg-card"
              )}>
                <div className={cn(
                  "absolute left-0 top-0 bottom-0 w-1",
                  task.priority === 'High' ? 'bg-destructive' : task.priority === 'Medium' ? 'bg-amber-500' : 'bg-slate-300'
                )} />

                <CardContent className="p-5 flex items-center gap-5">
                  <button 
                    onClick={() => void toggleTaskStatus(task.id)}
                    className="shrink-0 text-slate-300 hover:text-primary transition-colors focus:outline-none"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-7 h-7 text-green-500" />
                    ) : (
                      <Circle className="w-7 h-7" />
                    )}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                      <h3 className={cn(
                        "text-sm font-black uppercase tracking-tight truncate",
                        task.status === 'completed' && "line-through text-slate-400"
                      )}>
                        {task.title}
                      </h3>
                      {isReminderOverdue(task) && (
                        <Badge variant="destructive" className="h-4 text-[7px] font-black uppercase tracking-widest px-1.5 bg-red-600 animate-pulse">OVERDUE</Badge>
                      )}
                      <Badge variant="outline" className={cn(
                        "text-[7px] font-black uppercase px-1.5 border-none",
                        task.priority === 'High' ? 'bg-red-50 text-red-600' : task.priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'
                      )}>
                        {task.priority} Priority
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400">
                        <User className="w-3 h-3 text-primary/60" />
                        <span className="text-slate-600 truncate max-w-[150px]">{getStudentName(task.studentId)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400">
                        <Calendar className="w-3 h-3" />
                        {formatDateSafe(task.dueDate, 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400">
                        <Clock className="w-3 h-3" />
                        Assignee: {task.assignedTo}
                      </div>
                    </div>
                  </div>

                  {trustedIdentity && (canUpdateTask(task, trustedIdentity) || canDeleteTask(task, trustedIdentity)) && <div className="flex items-center gap-2">
                    {canUpdateTask(task, trustedIdentity) && <Button
                      variant="ghost"
                      size="icon"
                      title="Edit task"
                      aria-label={`Edit task: ${task.title}`}
                      className="h-9 w-9 text-slate-400 hover:text-primary"
                      onClick={() => { setIsAddDialogOpen(false); setEditingTask(task); }}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>}
                    {canDeleteTask(task, trustedIdentity) && <>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                      onClick={() => void removeTask(task.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    </>}
                  </div>}
                </CardContent>
              </Card>
            </ContextMenuActionWrapper>
          ))
        )}
      </div>

      {canCreate && <AddTaskDialog
        open={isAddDialogOpen || !!editingTask}
        task={editingTask ?? undefined}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddDialogOpen(false);
            setEditingTask(null);
          } else if (!editingTask) {
            setIsAddDialogOpen(true);
          }
        }}
      />}
    </div>
  );
}

export default function TasksPage() {
  const { trustedIdentity } = useAuth();
  const { linkedStudents, student, selectedStudentId, setSelectedStudentId, loading } = useLinkedPortalStudents();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";

  if (!isPortalUser) return <StaffTasksWorkspace />;
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">Loading reminders…</div>;
  if (!student) return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><CheckCircle2 className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Student profile not linked</h1><p className="mt-2 text-sm text-slate-600">Your account is not linked to a student record yet. Please contact your adviser.</p></div>;
  return <div className="space-y-4"><PortalStudentPicker students={linkedStudents} value={selectedStudentId} onChange={setSelectedStudentId} /><StudentRemindersWorkspace student={student} readOnly={trustedIdentity?.role === "parent"} /></div>;
}
