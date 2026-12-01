import type { School, UserRole } from "@/lib/types";
import type { TrustedIdentity } from "@/lib/security/auth-claims";

const schoolManagers = new Set<UserRole>(["admin", "superadmin", "operations"]);
const schoolReaders = new Set<UserRole>([
  "admin", "superadmin", "operations", "counselor", "finance", "accountant",
  "agent", "sub-agent", "student", "parent",
]);

export function canReadSchool(school: School, identity: TrustedIdentity | null): boolean {
  return Boolean(identity && schoolReaders.has(identity.role) && school.agencyId === identity.agencyId);
}

export function canManageSchools(identity: TrustedIdentity | null): boolean {
  return Boolean(identity && schoolManagers.has(identity.role));
}

export function canDeleteSchool(school: School, identity: TrustedIdentity | null): boolean {
  return Boolean(identity && school.agencyId === identity.agencyId && ["admin", "superadmin"].includes(identity.role));
}
