import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { buildPendingProfile, resolveTrustedIdentity } from "./auth-claims";

describe("resolveTrustedIdentity", () => {
  it("fails closed when claims are missing", () => {
    expect(resolveTrustedIdentity({ uid: "u1" }, { role: "superadmin", agencyId: "agency-a", status: "Active" })).toEqual({ state: "accessSetupRequired", identity: null });
  });

  it("blocks inactive claim identity", () => {
    expect(resolveTrustedIdentity({ uid: "u1", role: "admin", agencyId: "agency-a", active: false })).toEqual({ state: "accessSetupRequired", identity: null });
  });

  it("does not elevate role or agency from mutable profile fields", () => {
    expect(resolveTrustedIdentity(
      { uid: "u1", role: "student", agencyId: "agency-a", active: true },
      { role: "superadmin", agencyId: "agency-b", status: "Active" },
    )).toEqual({ state: "ready", identity: { uid: "u1", role: "student", agencyId: "agency-a", active: true } });
  });

  it("rejects unknown roles, empty agencies and missing uid", () => {
    expect(resolveTrustedIdentity({ uid: "u1", role: "root", agencyId: "agency-a", active: true }).state).toBe("accessSetupRequired");
    expect(resolveTrustedIdentity({ uid: "u1", role: "admin", agencyId: "  ", active: true }).state).toBe("accessSetupRequired");
    expect(resolveTrustedIdentity({ role: "admin", agencyId: "agency-a", active: true }).state).toBe("accessSetupRequired");
  });

  it("builds a pending self-signup profile without privileged fields", () => {
    const profile = buildPendingProfile("uid-1", {
      fullName: "  Student Name ",
      email: " STUDENT@EXAMPLE.TEST ",
      organisationName: " Partner Org ",
    }, 123);

    expect(profile).toEqual({
      uid: "uid-1", id: "uid-1", fullName: "Student Name", email: "student@example.test",
      phone: "", organisationName: "Partner Org", status: "Pending", createdAt: 123, updatedAt: 123,
    });
    expect(profile).not.toHaveProperty("role");
    expect(profile).not.toHaveProperty("agencyId");
    expect(profile).not.toHaveProperty("active");
    expect(profile).not.toHaveProperty("passphrase");
  });

  it("keeps login and signup free of pre-auth users-directory reads", () => {
    const login = readFileSync(path.join(process.cwd(), "src/app/login/page.tsx"), "utf8");
    const signup = readFileSync(path.join(process.cwd(), "src/app/signup/page.tsx"), "utf8");
    expect(login).not.toMatch(/collection\(db,\s*["']users["']\)/);
    expect(signup).not.toMatch(/collection\(db,\s*["']users["']\)/);
    expect(signup).toContain("buildPendingProfile");
  });
});
