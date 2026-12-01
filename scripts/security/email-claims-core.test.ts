import { describe, expect, it } from "vitest";
import { buildEmailClaims, planEmailClaims } from "./email-claims-core";

describe("email-based claim provisioning plan", () => {
  it("maps a verified company-domain account to admin claims when agency is configured", () => {
    expect(planEmailClaims({ uid: "admin-1", email: "owner@basechaninternational.com", emailVerified: true }, "agency-main"))
      .toEqual({ uid: "admin-1", status: "ready", role: "admin", agencyId: "agency-main", active: true });
  });

  it("maps only the designated Basechan Gmail address to counselor staff", () => {
    expect(planEmailClaims({ uid: "staff-1", email: "basechaninternational@gmail.com", emailVerified: true }, "agency-main"))
      .toMatchObject({ status: "ready", role: "counselor", agencyId: "agency-main" });
    expect(planEmailClaims({ uid: "other", email: "other@gmail.com", emailVerified: true }, "agency-main").status)
      .toBe("not-eligible");
  });

  it("leaves candidates pending when agency is not configured", () => {
    expect(planEmailClaims({ uid: "admin-1", email: "owner@basechaninternational.com", emailVerified: true }, ""))
      .toEqual({ uid: "admin-1", status: "pending-agency", role: "admin" });
  });

  it("refuses claim provisioning for unverified email addresses", () => {
    expect(planEmailClaims({ uid: "admin-1", email: "owner@basechaninternational.com", emailVerified: false }, "agency-main"))
      .toEqual({ uid: "admin-1", status: "unverified", role: "admin" });
  });

  it("preserves unrelated claims when building the authorized claim update", () => {
    const plan = planEmailClaims({ uid: "staff-1", email: "basechaninternational@gmail.com", emailVerified: true }, "agency-main");
    expect(buildEmailClaims({ featureAccess: ["leads"] }, plan)).toEqual({
      featureAccess: ["leads"], role: "counselor", agencyId: "agency-main", active: true,
    });
  });
});
