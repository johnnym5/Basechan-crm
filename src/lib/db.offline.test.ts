import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dbOps, getDB } from "@/lib/db";

describe("offline-first persistence", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { dbPromise: undefined, dispatchEvent: vi.fn() });
    vi.stubGlobal("navigator", { onLine: false });
    vi.stubGlobal("CustomEvent", class { constructor(public type: string) {} });
  });

  afterEach(async () => {
    const db = await getDB();
    db?.close();
    vi.unstubAllGlobals();
  });

  it("persists local data and queues a remote sync while offline", async () => {
    const student = { id: "offline-student", agencyId: "agency-a", name: "Local record" };
    const message = {
      id: "offline-message", agencyId: "agency-a", studentId: "offline-student", type: "student-staff",
      channel: "In-App", status: "Queued", text: "Saved before reconnecting",
    };
    const task = {
      id: "offline-task", agencyId: "agency-a", studentId: "offline-student", title: "Review application",
      description: "Check the latest documents", assignedTo: "Counselor", priority: "Medium", status: "pending",
      dueDate: Date.now(), createdAt: Date.now(), updatedAt: Date.now(),
    };
    const invoice = {
      id: "offline-invoice", agencyId: "agency-a", schoolId: "school-a", studentId: "offline-student",
      amount: 250, currency: "GBP", type: "Tuition", status: "Unpaid", dueDate: Date.now(), paidAmount: 0,
      createdAt: Date.now(), updatedAt: Date.now(),
    };
    await dbOps.save("students", student);
    await dbOps.save("messages", message);
    await dbOps.save("tasks", task);
    await dbOps.save("invoices", invoice);

    expect(await dbOps.getById("students", student.id)).toEqual(student);
    expect(await dbOps.getById("messages", message.id)).toEqual(message);
    expect(await dbOps.getById("tasks", task.id)).toEqual(task);
    expect(await dbOps.getById("invoices", invoice.id)).toEqual(invoice);
    const queue = await dbOps.getSyncQueue();
    expect(queue).toHaveLength(4);
    expect(queue).toEqual(expect.arrayContaining([
      expect.objectContaining({ store: "students", action: "save", data: student }),
      expect.objectContaining({ store: "messages", action: "save", data: message }),
      expect.objectContaining({ store: "tasks", action: "save", data: task }),
      expect.objectContaining({ store: "invoices", action: "save", data: invoice }),
    ]));
  });
});
