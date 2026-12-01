import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getLeadById: vi.fn(),
  updateLead: vi.fn(),
  getById: vi.fn(),
  save: vi.fn(),
  getCurrentTrustedIdentity: vi.fn(),
}));

vi.mock("@/app/dashboard/leads-management/leadService", () => ({
  leadService: { getLeadById: mocks.getLeadById, updateLead: mocks.updateLead },
}));
vi.mock("@/lib/db", () => ({ dbOps: { getById: mocks.getById, save: mocks.save } }));
vi.mock("@/lib/security/client-identity", () => ({
  getCurrentTrustedIdentity: mocks.getCurrentTrustedIdentity,
}));

import { convertLeadToStudent } from "./convertLeadToStudent";

describe("lead-to-student conversion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCurrentTrustedIdentity.mockResolvedValue({ uid: "staff-a", role: "admin", agencyId: "agency-a", active: true });
    mocks.getLeadById.mockResolvedValue({
      id: "lead-a", agencyId: "agency-a", name: "Ada Student", email: "ada@example.com", mobile: "+23480000000",
      businessType: "B2B", notes: [{ id: "note-a", content: "Keep lead history" }], preferredIntakeYear: "2027", testscore: "IELTS 7",
    });
    mocks.updateLead.mockImplementation(async (id, updates) => ({ id, agencyId: "agency-a", ...updates }));
    mocks.getById.mockResolvedValue(undefined);
    mocks.save.mockResolvedValue(undefined);
    vi.stubGlobal("crypto", { randomUUID: () => "log-a" });
  });

  it("creates the agency student while preserving source history and does not invent an application", async () => {
    const result = await convertLeadToStudent("lead-a");

    expect(mocks.getLeadById).toHaveBeenCalledWith("lead-a");
    expect(mocks.save).toHaveBeenCalledWith("students", expect.objectContaining({
      id: "lead-a", agencyId: "agency-a", name: "Ada Student", phone: "+23480000000",
      status: "Converted", businessModel: "B2B", preferredIntakeYear: "2027", testScore: "IELTS 7",
    }));
    expect(result.updatedLead).toMatchObject({ status: "Converted", isConverted: true, convertedStudentId: "lead-a" });
    expect(result.student.id).toBe("lead-a");
    expect(mocks.updateLead).toHaveBeenCalledWith("lead-a", expect.objectContaining({ status: "Converted", isConverted: true }));
    expect(mocks.save).toHaveBeenCalledWith("system_logs", expect.objectContaining({
      agencyId: "agency-a", performedByUid: "staff-a", studentId: "lead-a",
    }));
  });

  it("does not create a student if lead ownership validation fails", async () => {
    mocks.getLeadById.mockRejectedValue(new Error("Lead does not belong to the active agency."));

    await expect(convertLeadToStudent("foreign-lead")).rejects.toThrow(/agency/i);

    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("reuses an existing same-agency student when retrying a partial conversion", async () => {
    const existing = { id: "lead-a", agencyId: "agency-a", name: "Existing student" };
    mocks.getById.mockResolvedValue(existing);

    const result = await convertLeadToStudent("lead-a");

    expect(result.student).toBe(existing);
    expect(mocks.save).toHaveBeenCalledTimes(1);
    expect(mocks.save).toHaveBeenCalledWith("system_logs", expect.any(Object));
    expect(mocks.updateLead).toHaveBeenCalledWith("lead-a", expect.objectContaining({ convertedStudentId: "lead-a" }));
  });
});
