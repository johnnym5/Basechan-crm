import { describe, expect, it } from "vitest";
import { buildTenancyReport } from "./tenancy-report-core";

describe("buildTenancyReport", () => {
  it("reports agency assignment counts without exposing record data", () => {
    const report = buildTenancyReport({
      students: [
        { agencyId: "agency-a", name: "Private Student", email: "private@example.test" },
        { agencyId: " " },
        { agencyId: 42 },
        { email: "another-private@example.test" },
      ],
      tasks: [],
    });

    expect(report.collections).toEqual([
      { collection: "students", documentCount: 4, validAgencyIdCount: 1, missingAgencyIdCount: 1, invalidAgencyIdCount: 2 },
      { collection: "tasks", documentCount: 0, validAgencyIdCount: 0, missingAgencyIdCount: 0, invalidAgencyIdCount: 0 },
    ]);
    expect(JSON.stringify(report)).not.toContain("Private Student");
    expect(JSON.stringify(report)).not.toContain("private@example.test");
  });

  it("does not mutate the supplied records", () => {
    const records = { students: [{ agencyId: "agency-a", tags: ["retain"] }] };
    const before = structuredClone(records);

    buildTenancyReport(records);

    expect(records).toEqual(before);
  });

  it("rejects collection paths outside the audit allowlist", () => {
    expect(() => buildTenancyReport({ secrets: [{ agencyId: "agency-a" }] })).toThrow("Unexpected collection path");
  });
});
