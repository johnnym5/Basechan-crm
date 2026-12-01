import { describe, expect, it } from "vitest";
import { getVisaMilestones } from "./visa";

describe("getVisaMilestones", () => {
  it("returns not-recorded states when no visa data exists", () => {
    expect(getVisaMilestones({})).toEqual([
      { id: "cas", label: "CAS", value: "Not recorded", state: "unknown" },
      { id: "ihs", label: "IHS", value: "Not recorded", state: "unknown" },
      { id: "biometrics", label: "Biometrics", value: "Not scheduled", state: "unknown" },
      { id: "decision", label: "Visa decision", value: "Not recorded", state: "unknown" },
    ]);
  });

  it("maps CAS, IHS and visa decision progress without exposing editable status", () => {
    const milestones = getVisaMilestones({ casStatus: "Issued", ihsStatus: "Paid", biometricsDate: 1_800_000_000_000, visaDecision: "Approved" });
    expect(milestones.map(({ state }) => state)).toEqual(["complete", "complete", "scheduled", "complete"]);
  });

  it("keeps refusal as an exception and unknown status text visible", () => {
    const milestones = getVisaMilestones({ casStatus: "Awaiting university", visaDecision: "Refused" });
    expect(milestones[0]).toMatchObject({ value: "Awaiting university", state: "pending" });
    expect(milestones[3]).toMatchObject({ value: "Refused", state: "exception" });
    expect(getVisaMilestones({ visaDecision: "Rejected" })[3].state).toBe("exception");
    expect(getVisaMilestones({ visaDecision: "Denied" })[3].state).toBe("exception");
  });

  it("treats invalid or missing appointment dates as not scheduled", () => {
    expect(getVisaMilestones({ biometricsDate: Number.NaN })[2]).toEqual({
      id: "biometrics", label: "Biometrics", value: "Not scheduled", state: "unknown",
    });
  });
});
