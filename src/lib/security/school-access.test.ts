import { describe, expect, it } from "vitest";
import type { School, UserRole } from "@/lib/types";
import type { TrustedIdentity } from "@/lib/security/auth-claims";
import { canDeleteSchool, canManageSchools, canReadSchool } from "./school-access";

const school = { id: "school-a", agencyId: "agency-a" } as School;
const identity = (role: UserRole, uid = "user-a", agencyId = "agency-a"): TrustedIdentity => ({ uid, role, agencyId, active: true });

describe("institution registry access", () => {
  it("reads only schools in the trusted agency", () => {
    expect(canReadSchool(school, identity("student"))).toBe(true);
    expect(canReadSchool(school, identity("student", "user-a", "agency-b"))).toBe(false);
    expect(canReadSchool(school, identity("teacher"))).toBe(false);
    expect(canReadSchool(school, null)).toBe(false);
  });

  it("restricts management and deletion to the configured staff roles", () => {
    expect(canManageSchools(identity("operations"))).toBe(true);
    expect(canManageSchools(identity("student"))).toBe(false);
    expect(canDeleteSchool(school, identity("admin"))).toBe(true);
    expect(canDeleteSchool(school, identity("operations"))).toBe(false);
    expect(canDeleteSchool(school, identity("admin", "admin", "agency-b"))).toBe(false);
  });
});
