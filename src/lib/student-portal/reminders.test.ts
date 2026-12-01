import { describe, expect, it } from "vitest";
import type { Task } from "@/lib/types";
import { filterReminders, getReminderStats, getNextReminderStatus } from "./reminders";

const today = new Date(2026, 10, 11, 14, 0, 0, 0).getTime();
const dateAt = (day: number) => new Date(2026, 10, day, 0, 0, 0, 0).getTime();
const task = (id: string, dueDate: number, status: Task["status"] = "pending"): Task => ({
  id,
  agencyId: "agency",
  studentId: "student-1",
  title: id,
  description: "Follow-up",
  assignedTo: "Adviser",
  priority: "Medium",
  status,
  dueDate,
  createdAt: 1,
  updatedAt: 1,
});

describe("student reminders", () => {
  it("does not mark a calendar reminder overdue until the due day has passed", () => {
    const stats = getReminderStats([task("today", dateAt(11)), task("yesterday", dateAt(10))], today);
    expect(stats).toEqual({ pending: 2, overdue: 1 });
  });

  it("excludes completed tasks from pending and overdue counts", () => {
    expect(getReminderStats([task("done", dateAt(1), "completed")], today)).toEqual({ pending: 0, overdue: 0 });
  });

  it("filters empty, pending, and completed lists", () => {
    const tasks = [task("pending", dateAt(12)), task("done", dateAt(10), "completed")];
    expect(filterReminders([], "All")).toEqual([]);
    expect(filterReminders(tasks, "Pending").map(({ id }) => id)).toEqual(["pending"]);
    expect(filterReminders(tasks, "Completed").map(({ id }) => id)).toEqual(["done"]);
  });

  it("toggles between pending and completed", () => {
    expect(getNextReminderStatus("pending")).toBe("completed");
    expect(getNextReminderStatus("completed")).toBe("pending");
  });
});
