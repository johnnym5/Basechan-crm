import type { UserRole } from "@/lib/types";

export type EmailAccessClassification =
  | { kind: "staff"; role: "counselor" }
  | { kind: "admin"; role: "admin" }
  | { kind: "unlisted"; role: null };

const STAFF_EMAIL = "basechaninternational@gmail.com";
const ADMIN_DOMAIN = "basechaninternational.com";

/** This classifies an email for access review; it never grants trusted CRM claims. */
export function classifyEmailAccess(email: string | null | undefined): EmailAccessClassification {
  const normalized = email?.trim().toLowerCase() || "";
  if (normalized === STAFF_EMAIL) return { kind: "staff", role: "counselor" };

  const parts = normalized.split("@");
  if (parts.length === 2 && parts[0] && parts[1] === ADMIN_DOMAIN) return { kind: "admin", role: "admin" };
  return { kind: "unlisted", role: null };
}

export function isStaffOrAdminRole(role: UserRole): boolean {
  return ["admin", "superadmin", "counselor", "operations", "accountant", "finance"].includes(role);
}

export function isEmailRoleCompatible(email: string | null | undefined, role: UserRole): boolean {
  const classification = classifyEmailAccess(email);
  if (classification.kind === "unlisted") return !isStaffOrAdminRole(role);
  if (classification.kind === "admin") return role === classification.role;
  return role === classification.role;
}
