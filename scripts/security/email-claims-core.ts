import { classifyEmailAccess } from "../../src/lib/security/email-access";

export type EmailClaimsPlan =
  | { uid: string; status: "not-eligible" }
  | { uid: string; status: "unverified"; role: "admin" | "counselor" }
  | { uid: string; status: "pending-agency"; role: "admin" | "counselor" }
  | { uid: string; status: "ready"; role: "admin" | "counselor"; agencyId: string; active: true };

export function planEmailClaims(
  user: { uid: string; email?: string | null; emailVerified: boolean },
  agencyId: string,
): EmailClaimsPlan {
  const classification = classifyEmailAccess(user.email);
  if (classification.role !== "admin" && classification.role !== "counselor") {
    return { uid: user.uid, status: "not-eligible" };
  }
  if (!user.emailVerified) return { uid: user.uid, status: "unverified", role: classification.role };
  if (!agencyId.trim()) return { uid: user.uid, status: "pending-agency", role: classification.role };
  return { uid: user.uid, status: "ready", role: classification.role, agencyId, active: true };
}

export function buildEmailClaims(current: Record<string, unknown>, plan: EmailClaimsPlan) {
  if (plan.status !== "ready") throw new Error("Only verified eligible accounts with an agency can receive active claims.");
  return { ...current, role: plan.role, agencyId: plan.agencyId, active: true };
}
