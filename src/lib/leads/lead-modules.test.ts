import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const store = new Map<string, any>();
  return {
    store,
    getLeadById: vi.fn(async (id: string) => {
      const lead = store.get(id);
      if (!lead) throw new Error("Lead does not belong to the active agency.");
      return lead;
    }),
    updateLead: vi.fn(async (id: string, updates: Record<string, unknown>) => {
      const lead = store.get(id);
      if (!lead) throw new Error("Lead does not belong to the active agency.");
      const updated = { ...lead, ...updates };
      store.set(id, structuredClone(updated));
      return updated;
    }),
  };
});

vi.mock("@/app/dashboard/leads-management/leadService", () => ({
  leadService: { getLeadById: mocks.getLeadById, updateLead: mocks.updateLead },
}));

import { addShortlistedProgram, createCallLog, createNote, createReEnquiry, createReminder, getCallLogs, getNotes, getReEnquiries, getReminders, getShortlistedPrograms, removeShortlistedProgram, toggleReminderStatus } from "./lead-modules";

describe("offline-first lead profile modules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.store.clear();
    mocks.store.set("lead-1", { id: "lead-1", agencyId: "agency-a", name: "Ada Okafor", unrelated: "preserved" });
  });

  it("persists notes on the lead record without dropping existing fields", async () => {
    const created = await createNote("lead-1", "Follow up next week", "Counselor", "staff-1");
    const lead = mocks.store.get("lead-1");

    expect(created.content).toBe("Follow up next week");
    expect(created).toMatchObject({ author: "Counselor", authorId: "staff-1" });
    expect(lead.notes).toHaveLength(1);
    expect(lead.unrelated).toBe("preserved");
    expect(await getNotes("lead-1")).toEqual(lead.notes);
    expect(mocks.updateLead).toHaveBeenCalledWith("lead-1", expect.objectContaining({ notes: lead.notes }));
  });

  it("saves and toggles reminders locally", async () => {
    const reminder = await createReminder("lead-1", { note: "Call applicant", date: "2026-12-01" });
    expect(await getReminders("lead-1")).toHaveLength(1);

    const updated = await toggleReminderStatus(reminder.id, "Pending", "lead-1");
    expect(updated?.status).toBe("Completed");
    expect((await getReminders("lead-1"))[0].status).toBe("Completed");
  });

  it("does not read or mutate profile modules when ownership lookup rejects the lead", async () => {
    await expect(createNote("foreign-lead", "Do not expose this record")).rejects.toThrow(/agency/i);

    expect(mocks.updateLead).not.toHaveBeenCalled();
  });

  it("persists a lead's shortlisted programs independently and supports removal", async () => {
    mocks.store.set("lead-2", { id: "lead-2", agencyId: "agency-a", name: "Grace" });

    const added = await addShortlistedProgram("lead-1", {
      institution: "University of Manchester",
      program: "MSc Data Science",
      country: "United Kingdom",
    });

    expect(await getShortlistedPrograms("lead-1")).toEqual([added]);
    expect(await getShortlistedPrograms("lead-2")).toEqual([]);
    await removeShortlistedProgram("lead-1", added.id);
    expect(await getShortlistedPrograms("lead-1")).toEqual([]);
  });

  it("rejects incomplete shortlisted program entries without writing", async () => {
    await expect(addShortlistedProgram("lead-1", { institution: "", program: "MSc" })).rejects.toThrow(/required/i);
    expect(mocks.updateLead).not.toHaveBeenCalled();
  });

  it("stores call logs and re-enquiries on the correct lead and rejects invalid entries", async () => {
    mocks.store.set("lead-2", { id: "lead-2", agencyId: "agency-a", name: "Grace" });
    const call = await createCallLog("lead-1", { outcome: "Connected", durationMinutes: 12, notes: "Discussed intake", createdBy: "Counselor" });
    const reEnquiry = await createReEnquiry("lead-1", { intake: "September 2027", reason: "Deferred application", createdBy: "Counselor" });

    expect(await getCallLogs("lead-1")).toEqual([call]);
    expect(await getReEnquiries("lead-1")).toEqual([reEnquiry]);
    expect(await getCallLogs("lead-2")).toEqual([]);
    expect(await getReEnquiries("lead-2")).toEqual([]);
    await expect(createCallLog("lead-1", { outcome: "Connected", durationMinutes: -1, notes: "", createdBy: "" })).rejects.toThrow(/duration/i);
    await expect(createReEnquiry("lead-1", { intake: " ", reason: "", createdBy: "" })).rejects.toThrow(/intake/i);
  });
});
