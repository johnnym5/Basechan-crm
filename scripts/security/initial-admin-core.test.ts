import { describe, expect, it } from "vitest";
import { planInitialAdminClaims } from "./initial-admin-core";

describe("initial admin claim plan", () => {
  const user = {
    uid: "admin-uid",
    email: "ithub@basechaninternational.com",
    emailVerified: true,
  };

  it("plans active admin claims for only the designated verified account", () => {
    expect(planInitialAdminClaims({ ...user, customClaims: { feature: "kept" } }, "basechan-crm"))
      .toMatchObject({
        uid: "admin-uid", role: "admin", agencyId: "basechan-crm", active: true,
        claims: { feature: "kept", role: "admin", agencyId: "basechan-crm", active: true },
      });
  });

  it("refuses other company-domain accounts", () => {
    expect(() => planInitialAdminClaims({ ...user, email: "other@basechaninternational.com" }, "basechan-crm"))
      .toThrow(/designated initial admin/i);
  });

  it("refuses unverified, disabled, or agency-less accounts", () => {
    expect(() => planInitialAdminClaims({ ...user, emailVerified: false }, "basechan-crm")).toThrow(/unverified/i);
    expect(() => planInitialAdminClaims({ ...user, disabled: true }, "basechan-crm")).toThrow(/disabled/i);
    expect(() => planInitialAdminClaims(user, " ")).toThrow(/pending-agency/i);
  });
});
