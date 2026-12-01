import { describe, expect, it } from "vitest";
import { discoverCourses } from "./course-discovery-flow";

describe("static course discovery fallback", () => {
  it("rejects instead of presenting an empty AI response as a successful scan", async () => {
    await expect(discoverCourses({ query: "nursing", availableSchools: [] }))
      .rejects.toThrow("AI course discovery is not configured for static hosting.");
  });
});
