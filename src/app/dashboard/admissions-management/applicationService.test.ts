import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getAll: vi.fn(),
  getById: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
  getCurrentTrustedIdentity: vi.fn(),
}));

vi.mock("@/lib/db", () => ({ dbOps: mocks }));
vi.mock("@/lib/security/client-identity", () => ({
  getCurrentTrustedIdentity: mocks.getCurrentTrustedIdentity,
}));

import { applicationService } from "./applicationService";

const admin = { uid: "admin-a", role: "admin" as const, agencyId: "agency-a", active: true as const };
const student = { id: "student-a", agencyId: "agency-a", userId: "student-user", name: "Ada Student", email: "ada@example.com", assignedAgentId: "agent-a", applications: [] };

describe("tenant-scoped application service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCurrentTrustedIdentity.mockResolvedValue(admin);
    mocks.getAll.mockResolvedValue([]);
    mocks.getById.mockImplementation(async (_store: string, id: string) => id === "student-a" ? student : undefined);
    mocks.save.mockResolvedValue(undefined);
    mocks.delete.mockResolvedValue(undefined);
    vi.stubGlobal("crypto", { randomUUID: () => "app-new" });
  });

  it("returns only same-agency applications to staff", async () => {
    const applications = [
      { id: "app-a", agencyId: "agency-a", studentId: "student-a", university: "A", program: "P", status: "Submitted" },
      { id: "app-b", agencyId: "agency-b", studentId: "student-b", university: "B", program: "P", status: "Submitted" },
      { id: "legacy", studentId: "student-a", university: "Legacy", program: "P", status: "Submitted" },
    ];
    mocks.getAll.mockImplementation(async (store: string) => store === "students" ? [student] : applications);

    await expect(applicationService.getAllApplications()).resolves.toMatchObject([{ id: "app-a", agencyId: "agency-a" }]);
  });

  it("creates only against an existing same-agency student and stamps trusted agency", async () => {
    const created = await applicationService.createApplication({
      studentId: "student-a", university: "Coventry", program: "Nursing", status: "Submitted",
    });

    expect(created).toMatchObject({
      id: "app-new",
      studentId: "student-a",
      agencyId: "agency-a",
      stage: "Submitted",
      stageHistory: [{ stage: "Submitted", changedAt: expect.any(Number), changedBy: "admin-a" }],
    });
    expect(mocks.save).toHaveBeenCalledWith("applications", created);
    expect(mocks.save).toHaveBeenCalledWith("students", expect.objectContaining({
      id: "student-a", agencyId: "agency-a", applications: [created],
    }));
  });

  it("creates a pending application at the first pipeline stage", async () => {
    const created = await applicationService.createApplication({
      studentId: "student-a",
      university: "Coventry",
      program: "Nursing",
      status: "Pending",
      stage: "Started & Submitted For Options",
    });

    expect(created).toMatchObject({ status: "Pending", stage: "Started & Submitted For Options" });
    expect(mocks.save).toHaveBeenCalledWith("applications", created);
  });

  it("rejects missing, foreign, or forged student/agency fields before persistence", async () => {
    await expect(applicationService.createApplication({ university: "U", program: "P" })).rejects.toThrow(/student/i);
    await expect(applicationService.createApplication({ studentId: "student-b", university: "U", program: "P" })).rejects.toThrow(/agency|student/i);
    await expect(applicationService.createApplication({ studentId: "student-a", agencyId: "agency-b", university: "U", program: "P" })).rejects.toThrow(/agency/i);

    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("fails closed when trusted claims are unavailable", async () => {
    mocks.getCurrentTrustedIdentity.mockResolvedValue(null);

    await expect(applicationService.getAllApplications()).resolves.toEqual([]);
    await expect(applicationService.createApplication({ studentId: "student-a", university: "U", program: "P" })).rejects.toThrow(/active agency/i);
    expect(mocks.getAll).not.toHaveBeenCalled();
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("rejects cross-agency status changes and deletes before mutating", async () => {
    mocks.getById.mockImplementation(async (store: string, id: string) => {
      if (store === "applications" && id === "foreign-app") return { id, agencyId: "agency-b", studentId: "student-b" };
      return undefined;
    });

    await expect(applicationService.updateApplicationStatus("foreign-app", "Accepted")).rejects.toThrow(/agency/i);
    await expect(applicationService.deleteApplication("foreign-app", "student-b")).rejects.toThrow(/agency/i);
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.delete).not.toHaveBeenCalled();
  });

  it("validates every selected application before any batch status write", async () => {
    mocks.getById.mockImplementation(async (store: string, id: string) => {
      if (store === "applications" && id === "app-a") return { id, agencyId: "agency-a", studentId: "student-a" };
      if (store === "applications" && id === "app-b") return { id, agencyId: "agency-b", studentId: "student-b" };
      if (store === "students" && id === "student-a") return student;
      return undefined;
    });

    await expect(applicationService.updateApplicationsStatus(["app-a", "app-b"], "Accepted")).rejects.toThrow(/agency/i);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("updates only editable fields and rejects attempts to change tenant links", async () => {
    const app = { id: "app-a", agencyId: "agency-a", studentId: "student-a", university: "Old U", program: "Old P", status: "Submitted" };
    mocks.getById.mockImplementation(async (store: string, id: string) => store === "applications" && id === "app-a" ? app : id === "student-a" ? student : undefined);

    const updated = await applicationService.updateApplication("app-a", { university: "New U" });

    expect(updated).toMatchObject({ university: "New U", agencyId: "agency-a", studentId: "student-a" });
    expect(mocks.save).toHaveBeenCalledWith("applications", updated);
    mocks.save.mockClear();
    await expect(applicationService.updateApplication("app-a", { agencyId: "agency-b" } as never)).rejects.toThrow(/identity|student link/i);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("lets assigned agents update application work but not transfer application ownership", async () => {
    mocks.getCurrentTrustedIdentity.mockResolvedValue({ uid: "agent-a", role: "agent", agencyId: "agency-a", active: true });
    const app = {
      id: "app-a", agencyId: "agency-a", studentId: "student-a", status: "Submitted",
      assignedAgentId: "agent-a", assignedStaff: { id: "counselor-a", name: "Counselor A" },
    };
    mocks.getById.mockImplementation(async (store: string, id: string) => store === "applications" && id === "app-a" ? app : id === "student-a" ? student : undefined);

    await expect(applicationService.updateApplication("app-a", { notes: [{ id: "note-1", text: "Follow up" }] }))
      .resolves.toMatchObject({ notes: [{ id: "note-1" }] });
    mocks.save.mockClear();
    await expect(applicationService.updateApplication("app-a", { assignedAgentId: "agent-b" }))
      .rejects.toThrow(/assignment/i);
    await expect(applicationService.updateApplication("app-a", { assignedStaff: { id: "counselor-b", name: "Counselor B" } }))
      .rejects.toThrow(/assignment/i);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("keeps application notes and calls in the root and embedded records", async () => {
    const app = { id: "app-a", agencyId: "agency-a", studentId: "student-a", university: "U", program: "P", status: "Submitted" };
    mocks.getById.mockImplementation(async (store: string, id: string) => store === "applications" && id === "app-a" ? app : id === "student-a" ? student : undefined);
    const changes = {
      notes: [{ id: "note-1", text: "Check transcript", author: "Counselor", createdAt: 100 }],
      callLogs: [{ id: "call-1", summary: "Discussed intake", createdAt: 110 }],
    };

    const updated = await applicationService.updateApplication("app-a", changes);

    expect(updated).toMatchObject(changes);
    expect(mocks.save).toHaveBeenCalledWith("applications", updated);
    expect(mocks.save).toHaveBeenCalledWith("students", expect.objectContaining({
      id: "student-a",
      applications: [updated],
    }));
  });

  it("maps admissions statuses onto application pipeline stages and records the transition", async () => {
    const app = { id: "app-a", agencyId: "agency-a", studentId: "student-a", university: "U", program: "P", status: "Submitted", stage: "Submitted" };
    mocks.getById.mockImplementation(async (store: string, id: string) => store === "applications" && id === "app-a" ? app : id === "student-a" ? student : undefined);

    const updated = await applicationService.updateApplicationStatus("app-a", "Accepted");

    expect(updated).toMatchObject({ status: "Accepted", stage: "LOA/OL", stageHistory: [{ stage: "LOA/OL", changedAt: expect.any(Number), changedBy: "admin-a" }] });
    expect(mocks.save).toHaveBeenCalledWith("applications", updated);
    expect(mocks.save).toHaveBeenCalledWith("students", expect.objectContaining({ applications: [updated] }));
  });

  it("records direct pipeline stage changes in the service and rejects caller-supplied history", async () => {
    const app = { id: "app-a", agencyId: "agency-a", studentId: "student-a", university: "U", program: "P", status: "Submitted", stage: "Submitted" };
    mocks.getById.mockImplementation(async (store: string, id: string) => store === "applications" && id === "app-a" ? app : id === "student-a" ? student : undefined);

    const updated = await applicationService.updateApplication("app-a", { stage: "LOA/OL", status: "LOA/OL" });

    expect(updated).toMatchObject({
      stage: "LOA/OL",
      status: "LOA/OL",
      stageHistory: [{ stage: "LOA/OL", changedAt: expect.any(Number), changedBy: "admin-a" }],
    });
    await expect(applicationService.updateApplication("app-a", {
      stageHistory: [{ stage: "Visa Approved", changedAt: 1 }],
    })).rejects.toThrow(/unsupported/i);
    await expect(applicationService.updateApplication("app-a", {
      stage: "Invented stage",
      status: "Invented stage",
    })).rejects.toThrow(/valid application pipeline stage/i);
    await expect(applicationService.updateApplication("app-a", {
      stage: "Submitted",
      status: "Accepted",
    })).rejects.toThrow(/same pipeline step/i);
  });

  it("reads and updates legacy applications embedded only on a visible student", async () => {
    const legacyApplication = { id: "legacy-app", university: "Legacy University", program: "MSc", status: "Submitted", updatedAt: 50 };
    const legacyStudent = { ...student, applications: [legacyApplication] };
    mocks.getById.mockImplementation(async (store: string, id: string) => store === "students" && id === "student-a" ? legacyStudent : undefined);
    mocks.getAll.mockImplementation(async (store: string) => store === "students" ? [legacyStudent] : []);

    await expect(applicationService.getApplicationsByStudent("student-a")).resolves.toMatchObject([
      { id: "legacy-app", studentId: "student-a", agencyId: "agency-a", university: "Legacy University" },
    ]);
    const updated = await applicationService.updateApplication("legacy-app", { flagged: true });

    expect(updated).toMatchObject({ id: "legacy-app", flagged: true, agencyId: "agency-a", studentId: "student-a" });
    expect(mocks.save).toHaveBeenCalledWith("applications", updated);
    expect(mocks.save).toHaveBeenCalledWith("students", expect.objectContaining({ applications: [updated] }));
  });

  it("includes same-agency legacy embedded applications in the unified listing", async () => {
    const legacyStudent = { ...student, applications: [{ id: "legacy-app", university: "Legacy University", program: "MSc", status: "Submitted" }] };
    mocks.getAll.mockImplementation(async (store: string) => store === "students" ? [legacyStudent] : []);

    await expect(applicationService.getAllApplications()).resolves.toMatchObject([
      { id: "legacy-app", studentId: "student-a", agencyId: "agency-a", university: "Legacy University" },
    ]);
  });

  it("keeps the newest copy when root and embedded application records arrive out of order", async () => {
    const embeddedApplication = {
      id: "app-a", university: "Latest University", program: "MSc", status: "LOA/OL", updatedAt: 200,
    };
    const staleRootApplication = {
      id: "app-a", agencyId: "agency-a", studentId: "student-a", university: "Old University",
      program: "MSc", status: "Submitted", updatedAt: 100,
    };
    mocks.getAll.mockImplementation(async (store: string) =>
      store === "students" ? [{ ...student, applications: [embeddedApplication] }] : [staleRootApplication],
    );

    await expect(applicationService.getAllApplications()).resolves.toMatchObject([
      { id: "app-a", university: "Latest University", status: "LOA/OL", updatedAt: 200 },
    ]);
  });

  it("does not resolve or mutate a legacy embedded application from another agency", async () => {
    const foreignStudent = { ...student, id: "foreign-student", agencyId: "agency-b", applications: [
      { id: "foreign-embedded-app", university: "Foreign U", program: "MSc", status: "Submitted" },
    ] };
    mocks.getById.mockResolvedValue(undefined);
    mocks.getAll.mockImplementation(async (store: string) => store === "students" ? [foreignStudent] : []);

    await expect(applicationService.updateApplication("foreign-embedded-app", { flagged: true })).rejects.toThrow(/unavailable|not found/i);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("prevalidates the entire delete selection before removing any application", async () => {
    mocks.getById.mockImplementation(async (store: string, id: string) => {
      if (store === "applications" && id === "app-a") return { id, agencyId: "agency-a", studentId: "student-a" };
      if (store === "applications" && id === "app-b") return { id, agencyId: "agency-b", studentId: "student-b" };
      if (store === "students" && id === "student-a") return student;
      return undefined;
    });

    await expect(applicationService.deleteApplications(["app-a", "app-b"])).rejects.toThrow(/agency/i);
    expect(mocks.delete).not.toHaveBeenCalled();
  });

  it("limits student reads to the student's linked applications", async () => {
    mocks.getCurrentTrustedIdentity.mockResolvedValue({ uid: "student-user", role: "student", agencyId: "agency-a", active: true });
    mocks.getAll.mockImplementation(async (store: string) => store === "students" ? [student] : [
      { id: "app-a", agencyId: "agency-a", studentId: "student-a", university: "A", program: "P", status: "Submitted" },
      { id: "app-b", agencyId: "agency-a", studentId: "student-b", university: "B", program: "P", status: "Submitted" },
    ]);

    await expect(applicationService.getAllApplications()).resolves.toMatchObject([{ id: "app-a", studentId: "student-a" }]);
  });
});
