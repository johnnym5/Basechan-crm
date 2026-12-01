import { describe, expect, it } from "vitest";
import { planApprovedStudentClaims } from "./student-claims-core";

const approvedInput = {
  user: { uid: "student-uid", email: "student@example.org", emailVerified: true, customClaims: { feature: "kept" } },
  student: { id: "student-1", agencyId: "agency-1", userId: "student-uid", email: "student@example.org", accountLinkRequestId: "request-1" },
  request: { id: "request-1", uid: "student-uid", studentId: "student-1", agencyId: "agency-1", email: "student@example.org", status: "Approved" },
};

describe("approved student claims provisioning", () => {
  it("plans least-privilege student claims only for the approved matching link", () => {
    expect(planApprovedStudentClaims(approvedInput)).toEqual({
      uid: "student-uid", agencyId: "agency-1", role: "student", active: true,
      claims: { feature: "kept", agencyId: "agency-1", role: "student", active: true },
    });
  });

  it("refuses unverified, disabled, unapproved, or mismatched account links", () => {
    expect(() => planApprovedStudentClaims({ ...approvedInput, user: { ...approvedInput.user, emailVerified: false } })).toThrow(/verified/i);
    expect(() => planApprovedStudentClaims({ ...approvedInput, user: { ...approvedInput.user, disabled: true } })).toThrow(/disabled/i);
    expect(() => planApprovedStudentClaims({ ...approvedInput, request: { ...approvedInput.request, status: "Pending" } })).toThrow(/approved/i);
    expect(() => planApprovedStudentClaims({ ...approvedInput, student: { ...approvedInput.student, userId: "other" } })).toThrow(/match/i);
    expect(() => planApprovedStudentClaims({ ...approvedInput, request: { ...approvedInput.request, agencyId: "agency-2" } })).toThrow(/match/i);
  });

  it("refuses to overwrite another existing trusted role", () => {
    expect(() => planApprovedStudentClaims({
      ...approvedInput,
      user: { ...approvedInput.user, customClaims: { role: "admin", agencyId: "agency-1", active: true } },
    })).toThrow(/existing trusted role/i);
  });

  it("refuses to classify company admin, staff, or partner-whitelisted accounts as student accounts", () => {
    expect(() => planApprovedStudentClaims({
      ...approvedInput,
      user: { ...approvedInput.user, email: "owner@basechaninternational.com" },
    })).toThrow(/student account/i);
    expect(() => planApprovedStudentClaims({
      ...approvedInput,
      partnerEmails: ["student@example.org"],
    })).toThrow(/student account/i);
  });
});
