import { describe, expect, it } from "vitest";
import { getLinkedPortalStudents, getOverviewNextAction } from "./overview";
import type { Student } from "@/lib/types";
import type { TrustedIdentity } from "@/lib/security/auth-claims";

const records = [
  { id: "linked-student", agencyId: "agency-a", userId: "student-a", parentId: "parent-a", email: "shared@example.com" },
  { id: "another-linked", agencyId: "agency-a", userId: "student-b", parentId: "parent-a", email: "shared@example.com" },
  { id: "other-agency", agencyId: "agency-b", userId: "student-a", parentId: "parent-a", email: "shared@example.com" },
] as Student[];

const identity = (role: TrustedIdentity["role"], uid: string, agencyId = "agency-a"): TrustedIdentity => ({
  role, uid, agencyId, active: true,
});

describe("getLinkedPortalStudents", () => {
  it("uses the authenticated student UID and agency, never an email match", () => {
    expect(getLinkedPortalStudents(records, identity("student", "student-a")).map(({ id }) => id)).toEqual(["linked-student"]);
  });

  it("returns only records linked to a parent UID in that agency", () => {
    expect(getLinkedPortalStudents(records, identity("parent", "parent-a")).map(({ id }) => id)).toEqual(["linked-student", "another-linked"]);
    expect(getLinkedPortalStudents(records, identity("agent", "parent-a"))).toEqual([]);
    expect(getLinkedPortalStudents(records, null)).toEqual([]);
  });

  it("returns an empty result for an active portal identity with no linked student", () => {
    expect(getLinkedPortalStudents(records, identity("student", "unlinked-user"))).toEqual([]);
  });
});

describe("getOverviewNextAction", () => {
  it("offers the document checklist without claiming an upload is available", () => {
    const action = getOverviewNextAction({
      hasProfile: true,
      hasDocuments: false,
      hasApplication: false,
      hasOffer: false,
    });

    expect(action.title).toBe("Review document requirements");
    expect(action.label).toBe("Review documents");
    expect(action.href).toBe("/dashboard/documents");
  });

  it("routes a student with an application but no offer to application tracking", () => {
    const action = getOverviewNextAction({
      hasProfile: true,
      hasDocuments: true,
      hasApplication: true,
      hasOffer: false,
    });

    expect(action.href).toBe("/dashboard/admissions");
  });
});
