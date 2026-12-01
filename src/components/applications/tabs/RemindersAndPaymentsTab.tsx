"use client";

import { useState } from "react";
import { CheckCircle2, Clock, CreditCard, ListTodo, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useInvoices } from "@/hooks/useInvoices";
import { useTasks } from "@/hooks/useTasks";
import { useToast } from "@/hooks/use-toast";
import { formatDateSafe } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface RemindersAndPaymentsTabProps { record: ApplicationDashboardRecord; }

function money(amount: number, currency: string) {
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount); }
  catch { return `${currency} ${amount.toLocaleString()}`; }
}

export function RemindersAndPaymentsTab({ record }: RemindersAndPaymentsTabProps) {
  const { tasks, loading: tasksLoading, addTask, updateTask } = useTasks(record.studentId);
  const { invoices, loading: invoicesLoading } = useInvoices(record.studentId);
  const { trustedIdentity } = useAuth();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const canSeeFinance = ["admin", "superadmin", "finance", "accountant"].includes(trustedIdentity?.role ?? "");

  const createReminder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !dueDate || !trustedIdentity || saving) return;
    setSaving(true);
    try {
      await addTask({
        studentId: record.studentId,
        title: title.trim(),
        description: `Application follow-up for ${record.institution} · ${record.program}`,
        assignedTo: trustedIdentity.uid,
        priority: "Medium",
        dueDate: new Date(dueDate).getTime(),
      });
      setTitle(""); setDueDate("");
      toast({ title: "Reminder created", description: "The follow-up is saved to the linked student's task list." });
    } catch (error) {
      toast({ variant: "destructive", title: "Reminder not saved", description: error instanceof Error ? error.message : "Please try again." });
    } finally { setSaving(false); }
  };

  const toggleTask = async (id: string, completed: boolean) => {
    try { await updateTask(id, { status: completed ? "pending" : "completed" }); }
    catch (error) { toast({ variant: "destructive", title: "Reminder not updated", description: error instanceof Error ? error.message : "Please try again." }); }
  };

  return <div className="space-y-5">
    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-4 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-full bg-violet-50 text-violet-700"><ListTodo className="size-5" /></div><div><h3 className="text-lg font-semibold text-slate-950">Student Follow-ups</h3><p className="text-sm text-slate-500">Tasks attached to the linked student profile.</p></div></div>
      <form onSubmit={createReminder} className="mb-4 grid gap-2 sm:grid-cols-[1fr_190px_auto]"><Input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Follow-up task" className="rounded-full bg-slate-50" /><Input required type="datetime-local" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="rounded-full bg-slate-50" /><Button type="submit" disabled={!title.trim() || !dueDate || saving} className="rounded-full"><Plus className="mr-2 size-4" />{saving ? "Saving…" : "Add"}</Button></form>
      {tasksLoading ? <p className="py-6 text-center text-sm text-slate-500">Loading tasks…</p> : tasks.length === 0 ? <p className="rounded-2xl bg-slate-50 px-4 py-7 text-center text-sm text-slate-500">No follow-up tasks are linked to this student.</p> : <div className="space-y-2">{tasks.map((task) => <div key={task.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
        <button type="button" aria-label={task.status === "completed" ? "Reopen reminder" : "Complete reminder"} onClick={() => void toggleTask(task.id, task.status === "completed")} className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-emerald-700 ring-1 ring-slate-200">{task.status === "completed" ? <CheckCircle2 className="size-4" /> : <Clock className="size-4 text-slate-500" />}</button>
        <div className="min-w-0 flex-1"><p className={`text-sm font-medium ${task.status === "completed" ? "text-slate-500 line-through" : "text-slate-900"}`}>{task.title}</p><p className="mt-0.5 text-xs text-slate-500">Due {formatDateSafe(task.dueDate, "MMM d, yyyy h:mm a")} · {task.assignedTo}</p></div><Badge variant="outline" className="rounded-full capitalize">{task.status}</Badge>
      </div>)}</div>}
    </section>

    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-4 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><CreditCard className="size-5" /></div><div><h3 className="text-lg font-semibold text-slate-950">Student Invoices</h3><p className="text-sm text-slate-500">Financial records linked to this student.</p></div></div>
      {!canSeeFinance ? <p className="rounded-2xl bg-slate-50 px-4 py-7 text-center text-sm text-slate-600">Invoice details are restricted to Finance and Administrator roles.</p> : invoicesLoading ? <p className="py-6 text-center text-sm text-slate-500">Loading invoices…</p> : invoices.length === 0 ? <p className="rounded-2xl bg-slate-50 px-4 py-7 text-center text-sm text-slate-500">No invoices are recorded for this student.</p> : <div className="space-y-2">{invoices.map((invoice) => <article key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
        <div><p className="text-sm font-semibold text-slate-900">{invoice.description || invoice.type}</p><p className="mt-1 text-xs text-slate-500">Due {formatDateSafe(invoice.dueDate, "MMM d, yyyy")}</p></div><div className="text-right"><p className="text-sm font-semibold text-slate-900">{money(invoice.paidAmount, invoice.currency)} / {money(invoice.amount, invoice.currency)}</p><Badge variant="outline" className="mt-1 rounded-full">{invoice.status}</Badge></div>
      </article>)}</div>}
    </section>
  </div>;
}
