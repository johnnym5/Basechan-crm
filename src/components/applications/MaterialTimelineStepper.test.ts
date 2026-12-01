import { describe, expect, it } from "vitest";
import { getStageDateRows } from "./MaterialTimelineStepper";

describe("application stage date rows", () => {
  it("shows configured estimates separately from actual transition dates", () => {
    const rows = getStageDateRows(
      [{ stage: "Started & Submitted For Options", changedAt: 0 }],
      { "Started & Submitted For Options": 1_800_000_000_000 },
    );

    expect(rows[0]).toMatchObject({ estimatedAt: 1_800_000_000_000, actualAt: 0 });
    expect(rows[1]).toMatchObject({ estimatedAt: undefined, actualAt: undefined });
  });

  it("ignores malformed estimated dates and unknown stages", () => {
    const rows = getStageDateRows(
      [{ stage: "Unknown stage", changedAt: 100 }],
      { "Started & Submitted For Options": "tomorrow", Unknown: 200 },
    );

    expect(rows[0]).toMatchObject({ estimatedAt: undefined, actualAt: undefined });
    expect(rows).toHaveLength(9);
  });
});
