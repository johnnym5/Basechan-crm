import { describe, expect, it } from "vitest";
import { getNextApplicationIntake } from "./intake";

describe("getNextApplicationIntake", () => {
  it("selects the next supported intake in this year", () => {
    expect(getNextApplicationIntake(new Date(2027, 3, 20))).toEqual({ intakeMonth: "May", intakeYear: "2027" });
  });

  it("rolls to January of the following year after the last supported intake", () => {
    expect(getNextApplicationIntake(new Date(2027, 10, 1))).toEqual({ intakeMonth: "January", intakeYear: "2028" });
  });

  it("keeps the current supported intake month selectable", () => {
    expect(getNextApplicationIntake(new Date(2027, 8, 30))).toEqual({ intakeMonth: "September", intakeYear: "2027" });
  });
});
