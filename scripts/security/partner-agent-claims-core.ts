export type PartnerAgentClaimsPlan =
  | { uid: string; status: "not-active" | "email-mismatch" | "unverified" | "disabled" | "pending-agency" | "identity-conflict" }
  | { uid: string; status: "ready"; role: "agent"; agencyId: string; active: true };

interface PartnerWhitelistEntry {
  email: string;
  agencyId: string;
  active: boolean;
}

interface AuthUserForPartnerProvisioning {
  uid: string;
  email?: string | null;
  emailVerified: boolean;
  disabled?: boolean;
  customClaims?: Record<string, unknown>;
}

export function planPartnerAgentClaims(
  user: AuthUserForPartnerProvisioning,
  entry: PartnerWhitelistEntry,
): PartnerAgentClaimsPlan {
  const uid = user.uid;
  if (entry.active !== true) return { uid, status: "not-active" };
  const email = user.email?.trim().toLowerCase() || "";
  const listedEmail = entry.email.trim().toLowerCase();
  if (!email || email !== listedEmail) return { uid, status: "email-mismatch" };
  if (user.disabled) return { uid, status: "disabled" };
  if (!user.emailVerified) return { uid, status: "unverified" };
  const agencyId = entry.agencyId.trim();
  if (!agencyId) return { uid, status: "pending-agency" };

  const claims = user.customClaims || {};
  if (claims.active === true && (claims.role !== "agent" || claims.agencyId !== agencyId)) {
    return { uid, status: "identity-conflict" };
  }

  return { uid, status: "ready", role: "agent", agencyId, active: true };
}

export function buildPartnerAgentClaims(current: Record<string, unknown>, plan: PartnerAgentClaimsPlan) {
  if (plan.status !== "ready") throw new Error("Only an active, verified, matching partner entry can receive agent claims.");
  return { ...current, role: plan.role, agencyId: plan.agencyId, active: true };
}
