import { buildEmailClaims, planEmailClaims } from "./email-claims-core";

export const INITIAL_ADMIN_EMAIL = "ithub@basechaninternational.com";

export function planInitialAdminClaims(
  user: { uid: string; email?: string | null; emailVerified: boolean; disabled?: boolean; customClaims?: Record<string, unknown> },
  agencyId: string,
) {
  if (user.email?.trim().toLowerCase() !== INITIAL_ADMIN_EMAIL) {
    throw new Error("The requested account is not the designated initial admin account.");
  }
  if (user.disabled) throw new Error("The designated admin account is disabled in Firebase Auth.");

  const plan = planEmailClaims(user, agencyId);
  if (plan.status !== "ready" || plan.role !== "admin") {
    throw new Error(`The designated admin account cannot be activated (${plan.status}).`);
  }

  return {
    uid: user.uid,
    email: INITIAL_ADMIN_EMAIL,
    role: plan.role,
    agencyId: plan.agencyId,
    active: plan.active,
    claims: buildEmailClaims(user.customClaims || {}, plan),
  };
}
