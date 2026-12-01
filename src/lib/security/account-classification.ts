export type SignupAccountType = "admin" | "counselor" | "agent" | "student";

const STAFF_EMAIL = "basechaninternational@gmail.com";
const ADMIN_DOMAIN = "basechaninternational.com";

export function normalizeAccountEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Classifies signup intent only; trusted roles still come from Firebase claims. */
export function classifySignupAccount(email: string, partnerEmails: readonly string[] = []): SignupAccountType {
  const normalized = normalizeAccountEmail(email);
  if (normalized === STAFF_EMAIL) return "counselor";
  const [local, domain, ...extra] = normalized.split("@");
  if (local && !extra.length && domain === ADMIN_DOMAIN) return "admin";
  if (partnerEmails.some((entry) => normalizeAccountEmail(entry) === normalized)) return "agent";
  return "student";
}

export function isTrustedAccountRoleAllowed(
  email: string,
  role: string,
  partnerAgencyId?: string,
  identityAgencyId?: string,
): boolean {
  const accountType = classifySignupAccount(email, partnerAgencyId ? [email] : []);
  if (accountType === "admin") return role === "admin";
  if (accountType === "counselor") return role === "counselor";
  if (accountType === "agent") return role === "agent" && !!partnerAgencyId && partnerAgencyId === identityAgencyId;
  return role === "student";
}
