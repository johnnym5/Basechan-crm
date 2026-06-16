"use client";

import { useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  Clock,
  Trash2,
  ListTodo
} from "lucide-react";
import { formatDateSafe } from "@/lib/utils";
import { AddTaskDialog } from "@/components/tasks/AddTaskDialog";
import { cn } from "@/lib/utils";

export function StudentTasks({ studentId }: { studentId: string }) {
  const { tasks, loading, toggleTaskStatus, deleteTask } = useTasks(studentId);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const isOverdue = (date: number) => {
    return date < Date.now() && tasks.find(t => t.dueDate === date)?.status === 'Pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Profile Directives</h3>
        <Button onClick={() => setIsAddDialogOpen(true)} size="sm" className="gap-2 font-black uppercase text-[10px] tracking-widest">
          <Plus className="w-3.5 h-3.5" />
          Assign Directive
        </Button>
      </div>

      <div className="grid gap-3">
        {loading ? (
          <div className="h-32 flex items-center justify-center text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[10px] font-black uppercase tracking-widest">Accessing Queue...</span>
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-muted-foreground bg-white/50">
            <ListTodo className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No active directives for this record.</p>
          </div>
        ) : (
          tasks.map((task) => (
            <Card key={task.id} className={cn(
              "group transition-all hover:shadow-md border-slate-200",
              task.status === 'Completed' && "bg-slate-50/50 opacity-80"
            )}>
              <CardContent className="p-4 flex items-center gap-4">
                <button 
                  onClick={() => toggleTaskStatus(task.id)}
                  className="shrink-0 text-slate-300 hover:text-primary transition-colors"
                >
                  {task.status === 'Completed' ? (
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  ) : (
                    <Circle className="w-6 h-6" />
                  )}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={cn(
                      "font-bold text-slate-900 truncate",
                      task.status === 'Completed' && "line-through text-slate-400"
                    )}>
                      {task.title}
                    </h3>
                    {isOverdue(task.dueDate) && (
                      <Badge variant="destructive" className="h-4 text-[8px] font-black uppercase">Overdue</Badge>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase">
                      <Calendar className="w-3 h-3 shrink-0" />
                      {formatDateSafe(task.dueDate, 'MMM d, yyyy')}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase">
                      <Clock className="w-3 h-3 shrink-0" />
                      Assignee: {task.assignedTo}
                    </div>
                    <Badge variant="outline" className={cn(
                      "text-[8px] font-black uppercase border-none",
                      task.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                    )}>
                      {task.priority} Priority
                    </Badge>
                  </div>
                </div>

                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => deleteTask(task.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <AddTaskDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />
    </div>
  );
}
