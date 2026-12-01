"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Check, CheckCircle2, Circle, Clock3, ListTodo, Loader2, RefreshCw } from "lucide-react";
import type { Student, Task } from "@/lib/types";
import { useTasks } from "@/hooks/useTasks";
import { Button } from "@/components/ui/button";
import { cn, formatDateSafe } from "@/lib/utils";
import { filterReminders, getNextReminderStatus, getReminderStats, isReminderOverdue, type ReminderFilter } from "@/lib/student-portal/reminders";
import { useToast } from "@/hooks/use-toast";

export function StudentRemindersWorkspace({ student, readOnly = false }: { student: Student; readOnly?: boolean }) {
  const { tasks, loading, updateTask, refresh } = useTasks(student.id);
  const { toast } = useToast();
  const [filter, setFilter] = useState<ReminderFilter>("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const sortedTasks = useMemo(() => [...tasks].sort((a, b) => a.dueDate - b.dueDate), [tasks]);
  const visibleTasks = filterReminders(sortedTasks, filter);
  const { pending, overdue } = getReminderStats(tasks);

  const toggle = async (task: Task) => {
    setUpdatingId(task.id);
    try {
      await updateTask(task.id, { status: getNextReminderStatus(task.status) });
    } catch (error) {
      console.error("Failed to update reminder:", error);
      toast({ variant: "destructive", title: "Reminder not updated", description: "Could not save this change on your device. Please try again." });
    }
    finally { setUpdatingId(null); }
  };

  return <div className="mx-auto w-full max-w-[1200px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">Reminders</h1><p className="mt-1 text-sm text-slate-600">Your adviser’s follow-ups and important next steps.</p></div>
      <div className="flex gap-2 text-xs"><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">{pending} pending</span><span className={cn("rounded-lg px-3 py-2", overdue ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800")}>{overdue} overdue</span></div>
    </header>

    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">{(["All", "Pending", "Completed"] as const).map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={cn("rounded-full px-3 py-1.5 text-xs font-medium", filter === item ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-100")}>{item}{item === "Pending" ? ` (${pending})` : ""}</button>)}</div>
        <Button type="button" variant="outline" size="sm" onClick={() => void refresh()} className="h-8 rounded-lg border-slate-200 text-xs"><RefreshCw className="mr-2 size-3.5" />Refresh</Button>
      </div>
      <div className="p-4 sm:p-5">
        {loading ? <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" />Loading reminders</div>
          : visibleTasks.length ? <div className="space-y-2">{visibleTasks.map((task) => {
            const isOverdue = isReminderOverdue(task);
            return <article key={task.id} className={cn("flex items-start gap-3 rounded-lg border p-3 sm:items-center sm:p-4", task.status === "completed" ? "border-slate-100 bg-slate-50" : isOverdue ? "border-rose-100 bg-rose-50/40" : "border-slate-200 bg-white")}>
              {readOnly ? <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 sm:mt-0">{task.status === "completed" ? <CheckCircle2 className="size-5 text-emerald-600" /> : <Circle className="size-5" />}</span> : <button type="button" onClick={() => void toggle(task)} disabled={updatingId === task.id} aria-label={task.status === "completed" ? "Mark reminder as pending" : "Mark reminder complete"} className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 sm:mt-0">
                {updatingId === task.id ? <Loader2 className="size-4 animate-spin" /> : task.status === "completed" ? <CheckCircle2 className="size-5 text-emerald-600" /> : <Circle className="size-5" />}
              </button>}
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className={cn("text-sm font-medium", task.status === "completed" ? "text-slate-500 line-through" : "text-slate-900")}>{task.title}</h2>{isOverdue && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-medium text-rose-800">Overdue</span>}<span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">{task.priority} priority</span></div><p className="mt-1 text-xs leading-5 text-slate-600">{task.description}</p><div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500"><span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" />Due {formatDateSafe(task.dueDate, "dd MMM yyyy")}</span><span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" />{task.status === "completed" ? "Completed" : "Pending"}</span></div></div>
              {!readOnly && task.status === "pending" && <Button type="button" variant="outline" size="sm" disabled={updatingId === task.id} onClick={() => void toggle(task)} className="hidden h-8 shrink-0 rounded-lg border-slate-200 text-xs sm:inline-flex"><Check className="mr-1.5 size-3.5" />Complete</Button>}
            </article>;
          })}</div> : <div className="flex min-h-56 flex-col items-center justify-center text-center"><span className="flex size-12 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400"><ListTodo className="size-5" /></span><h2 className="mt-3 text-sm font-semibold text-slate-900">{filter === "All" ? "You’re all caught up" : `No ${filter.toLowerCase()} reminders`}</h2><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">New follow-ups from your adviser will appear here.</p></div>}
      </div>
    </section>
    <p className="text-xs text-slate-500">{readOnly ? "Reminder status is managed by the student or adviser." : "Changes are saved on this device and sync when a connection is available."}</p>
  </div>;
}
