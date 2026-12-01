import { describe, expect, it } from "vitest";
import { classifyStudentApplicationStage, getStudentApplicationStatusLabel, summarizeStudentApplications } from "./application-progress";

describe("classifyStudentApplicationStage", () => {
  it("maps a primary stage to its real pipeline position", () => {
    expect(classifyStudentApplicationStage({ status: "Submitted" })).toEqual({ kind: "primary", label: "Submitted", index: 3 });
  });

  it("normalizes detailed offer statuses to the offer stage", () => {
    expect(classifyStudentApplicationStage({ status: "LOA/OL (Not Deferred - Fresh Application)" })).toEqual({ kind: "primary", label: "LOA/OL", index: 4 });
  });

  it("uses the canonical stage for display when legacy status is stale", () => {
    expect(getStudentApplicationStatusLabel({ status: "Submitted", stage: "CAS Received" })).toBe("CAS Received");
  });

  it("classifies refund and closed records as an exception", () => {
    expect(classifyStudentApplicationStage({ status: "Refund & Closed" })).toEqual({ kind: "exception", label: "Refund & Closed" });
  });

  it.each([
    ["Cancelled", "Cancel Withdrawn"],
    ["Withdrawn", "Cancel Withdrawn"],
    ["Refund Required", "Refund Required"],
    ["Offer Letter Expired", "Offer Letter Expired"],
    ["Rejected by Institution", "Rejection From Institution"],
    ["Other", "Other"],
  ])("keeps %s out of the primary journey", (status, label) => {
    expect(classifyStudentApplicationStage({ status })).toEqual({ kind: "exception", label });
  });

  it("does not invent a first-stage position for an unknown status", () => {
    expect(classifyStudentApplicationStage({ status: "Imported - needs review" })).toEqual({ kind: "unknown", label: "Imported - needs review" });
  });

  it("handles a missing application status", () => {
    expect(classifyStudentApplicationStage({ status: "" })).toEqual({ kind: "unknown", label: "Status not provided" });
  });

  it("counts only in-progress primary stages as active and counts offers by normalized stage", () => {
    expect(summarizeStudentApplications([
      { status: "Submitted" },
      { status: "Accepted" },
      { status: "Rejected", stage: "Rejection From Institution" },
      { status: "Enrolled & Closed" },
      { status: "Imported - needs review" },
    ])).toEqual({ total: 5, active: 2, offers: 2 });
  });

  it("keeps an offer counted after the application advances to later primary stages", () => {
    expect(summarizeStudentApplications([
      { status: "Tuition Fee Paid", stage: "Tuition Fee Paid" },
      { status: "Visa Approved", stage: "Visa Approved" },
    ])).toEqual({ total: 2, active: 2, offers: 2 });
  });

  it("returns zero counts for an empty application list", () => {
    expect(summarizeStudentApplications([])).toEqual({ total: 0, active: 0, offers: 0 });
  });
});
