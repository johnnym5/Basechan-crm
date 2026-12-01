import type { Task } from "@/lib/types";

export type ReminderFilter = "All" | "Pending" | "Completed";

function isOverdue(task: Task, now: number): boolean {
  if (task.status !== "pending") return false;
  const due = new Date(task.dueDate);
  const today = new Date(now);
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return due.getTime() < today.getTime();
}

export function getReminderStats(tasks: Task[], now = Date.now()) {
  return {
    pending: tasks.filter((task) => task.status === "pending").length,
    overdue: tasks.filter((task) => isOverdue(task, now)).length,
  };
}

export function filterReminders(tasks: Task[], filter: ReminderFilter): Task[] {
  if (filter === "All") return tasks;
  const status = filter === "Pending" ? "pending" : "completed";
  return tasks.filter((task) => task.status === status);
}

export function getNextReminderStatus(status: Task["status"]): Task["status"] {
  return status === "completed" ? "pending" : "completed";
}

export function isReminderOverdue(task: Task, now = Date.now()): boolean {
  return isOverdue(task, now);
}
