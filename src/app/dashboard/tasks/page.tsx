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
  MoreVertical,
  Filter
} from "lucide-react";
import { formatDateSafe } from "@/lib/utils";
import { AddTaskDialog } from "@/components/tasks/AddTaskDialog";
import { cn } from "@/lib/utils";

export default function TasksPage() {
  const { tasks, loading, toggleTaskStatus, deleteTask } = useTasks();
  const { students } = useStudents();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Completed'>('All');

  const filteredTasks = tasks.filter(task => {
    if (filter === 'All') return true;
    return task.status === filter;
  });

  const getStudentName = (id: string) => {
    return students.find(s => s.id === id)?.name || "Unknown Student";
  };

  const isOverdue = (date: number) => {
    return date < Date.now() && tasks.find(t => t.dueDate === date)?.status === 'Pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Task Center</h1>
          <p className="text-muted-foreground text-sm">Manage operational deadlines and staff assignments.</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2 w-full sm:w-auto justify-center">
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      <div className="flex items-center gap-2 border-b pb-4 overflow-x-auto scrollbar-hide">
        {(['All', 'Pending', 'Completed'] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter(f)}
            className="rounded-full px-4 shrink-0"
          >
            {f}
          </Button>
        ))}
      </div>

      <div className="grid gap-3">
        {loading ? (
          <div className="h-32 flex items-center justify-center text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              Loading terminal tasks...
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-muted-foreground bg-white/50">
            <CheckCircle2 className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium text-slate-500">No tasks identified in this segment.</p>
            <Button variant="link" onClick={() => setIsAddDialogOpen(true)}>Create your first task</Button>
          </div>
        ) : (
          filteredTasks.map((task) => (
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
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className={cn(
                      "font-semibold text-slate-900 truncate",
                      task.status === 'Completed' && "line-through text-slate-400"
                    )}>
                      {task.title}
                    </h3>
                    {isOverdue(task.dueDate) && (
                      <Badge variant="destructive" className="h-5 text-[10px] uppercase">Overdue</Badge>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <User className="w-3 h-3 shrink-0" />
                      <span className="font-medium text-slate-600 truncate max-w-[120px]">{getStudentName(task.studentId)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3 shrink-0" />
                      {formatDateSafe(task.dueDate, 'MMM d, yyyy')}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[150px]">Assigned to: {task.assignedTo}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-slate-400 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteTask(task.id)}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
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