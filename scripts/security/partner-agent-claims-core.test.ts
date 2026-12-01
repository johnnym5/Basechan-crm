import { describe, expect, it } from "vitest";
import { buildPartnerAgentClaims, planPartnerAgentClaims } from "./partner-agent-claims-core";

describe("partner-agent claim provisioning", () => {
  const entry = { email: "Agent@partner.org", agencyId: "basechan-crm", active: true };
  const user = { uid: "agent-1", email: "agent@partner.org", emailVerified: true };

  it("grants agent claims only for a verified active exact-email entry", () => {
    expect(planPartnerAgentClaims(user, entry)).toEqual({
      uid: "agent-1", status: "ready", role: "agent", agencyId: "basechan-crm", active: true,
    });
  });

  it("refuses inactive entries, mismatched emails, unverified and disabled users", () => {
    expect(planPartnerAgentClaims(user, { ...entry, active: false }).status).toBe("not-active");
    expect(planPartnerAgentClaims(user, { ...entry, email: "other@partner.org" }).status).toBe("email-mismatch");
    expect(planPartnerAgentClaims({ ...user, emailVerified: false }, entry).status).toBe("unverified");
    expect(planPartnerAgentClaims({ ...user, disabled: true }, entry).status).toBe("disabled");
  });

  it("does not transfer an active identity across roles or agencies", () => {
    expect(planPartnerAgentClaims({ ...user, customClaims: { active: true, role: "admin", agencyId: "basechan-crm" } }, entry).status)
      .toBe("identity-conflict");
    expect(planPartnerAgentClaims({ ...user, customClaims: { active: true, role: "agent", agencyId: "agency-other" } }, entry).status)
      .toBe("identity-conflict");
  });

  it("preserves unrelated claims when activating an agent", () => {
    const plan = planPartnerAgentClaims(user, entry);
    expect(buildPartnerAgentClaims({ featureAccess: ["leads"] }, plan)).toEqual({
      featureAccess: ["leads"], role: "agent", agencyId: "basechan-crm", active: true,
    });
  });
});
