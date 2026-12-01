import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  identity: null as null | { uid: string; role: string; agencyId: string; active: true },
  records: [] as Array<Record<string, unknown>>,
  getAll: vi.fn(async () => mocks.records),
  getById: vi.fn(async (_store: string, id: string) => mocks.records.find((record) => record.id === id) || null),
  save: vi.fn(async (_store: string, record: Record<string, unknown>) => { mocks.records.push(record); }),
  delete: vi.fn(async (_store: string, id: string) => { mocks.records = mocks.records.filter((record) => record.id !== id); }),
}));

vi.mock("@/lib/db", () => ({ dbOps: { getAll: mocks.getAll, getById: mocks.getById, save: mocks.save, delete: mocks.delete } }));
vi.mock("@/lib/security/client-identity", () => ({ getCurrentTrustedIdentity: async () => mocks.identity }));

import { leadService } from "./leadService";

describe("lead service access boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.identity = { uid: "staff-a", role: "counselor", agencyId: "agency-a", active: true };
    mocks.records = [{ id: "lead-a", agencyId: "agency-a", name: "Ada" }, { id: "lead-b", agencyId: "agency-b", name: "Other agency" }];
  });

  it.each(["student", "parent"])("denies %s access to agency lead records", async (role) => {
    mocks.identity = { uid: "portal-user", role, agencyId: "agency-a", active: true };

    await expect(leadService.getLeads()).resolves.toEqual([]);
    await expect(leadService.updateLead("lead-a", { name: "Changed" })).rejects.toThrow(/staff account/i);
    await expect(leadService.batchDeleteLeads(["lead-a"])).rejects.toThrow(/staff account/i);
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.delete).not.toHaveBeenCalled();
  });

  it("limits agent reads and updates to leads assigned to that agent", async () => {
    mocks.identity = { uid: "agent-a", role: "agent", agencyId: "agency-a", active: true };
    mocks.records.push({ id: "lead-assigned", agencyId: "agency-a", assignedAgentId: "agent-a" });

    await expect(leadService.getLeads()).resolves.toEqual([expect.objectContaining({ id: "lead-assigned" })]);
    await expect(leadService.updateLead("lead-a", { name: "Changed" })).rejects.toThrow(/assigned/i);
    await expect(leadService.updateLead("lead-assigned", { name: "Updated" })).resolves.toMatchObject({ name: "Updated" });
  });

  it("prevents agents from changing ownership fields or reassigning leads", async () => {
    mocks.identity = { uid: "agent-a", role: "agent", agencyId: "agency-a", active: true };
    mocks.records.push({
      id: "lead-assigned", agencyId: "agency-a", assignedAgentId: "agent-a",
      assigned_staff_id: "agent-a", ownerId: "agent-a",
    });

    await expect(leadService.updateLead("lead-assigned", { assignedAgentId: "agent-b" })).rejects.toThrow(/assignment/i);
    await expect(leadService.updateLead("lead-assigned", { assigned_staff_id: "agent-b" })).rejects.toThrow(/assignment/i);
    await expect(leadService.updateLead("lead-assigned", { ownerId: "agent-b" })).rejects.toThrow(/assignment/i);
    await expect(leadService.batchAssignLeads(["lead-assigned"], "agent-b")).rejects.toThrow(/assign leads/i);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("allows lead deletion only for administrators", async () => {
    mocks.identity = { uid: "admin-a", role: "admin", agencyId: "agency-a", active: true };
    await expect(leadService.batchDeleteLeads(["lead-a"])).resolves.toEqual(["lead-a"]);
    mocks.identity = { uid: "agent-a", role: "agent", agencyId: "agency-a", active: true };
    mocks.records.push({ id: "lead-assigned", agencyId: "agency-a", assignedAgentId: "agent-a" });
    await expect(leadService.batchDeleteLeads(["lead-assigned"])).rejects.toThrow(/administrators/i);
  });

  it("allows a staff update only within the active agency", async () => {
    await expect(leadService.updateLead("lead-a", { name: "Updated" })).resolves.toMatchObject({ name: "Updated", agencyId: "agency-a" });
    await expect(leadService.updateLead("lead-b", { name: "Changed" })).rejects.toThrow(/does not belong/i);
    expect(mocks.save).toHaveBeenCalledTimes(1);
  });

  it("assigns newly created agent leads to their creator", async () => {
    mocks.identity = { uid: "agent-a", role: "agent", agencyId: "agency-a", active: true };
    const created = await leadService.createLead({
      name: "New applicant", email: "new@example.test", source: "Referral", status: "New", assignedAgentId: "agent-other",
      assigned_staff_id: "agent-other", ownerId: "agent-other",
    });

    expect(created).toMatchObject({ agencyId: "agency-a", assignedAgentId: "agent-a", sourceCategory: "organic" });
    expect(created.assigned_staff_id).toBeUndefined();
    expect(created.ownerId).toBeUndefined();
    expect(mocks.save).toHaveBeenCalledWith("leads", expect.objectContaining({ agencyId: "agency-a", assignedAgentId: "agent-a" }));

    const imported = await leadService.createLead({
      name: "Imported applicant", email: "imported@example.test", source: "Campaign", sourceCategory: "in_organic", status: "New",
    });
    expect(imported.sourceCategory).toBe("in_organic");
  });
});
