import type { UserRole } from "@/lib/types";

export const AUTHORIZED_ROLES: readonly UserRole[] = [
  "superadmin", "admin", "teacher", "accountant", "finance", "counselor", "agent", "sub-agent", "student", "parent", "operations",
];

export interface TrustedIdentity {
  uid: string;
  role: UserRole;
  agencyId: string;
  active: true;
}

export type IdentityResolution =
  | { state: "ready"; identity: TrustedIdentity }
  | { state: "accessSetupRequired"; identity: null };

export function resolveTrustedIdentity(
  claims: Record<string, unknown> | null | undefined,
  _profile?: Record<string, unknown> | null,
  uid?: string,
): IdentityResolution {
  const claimUid = typeof claims?.uid === "string" ? claims.uid : uid;
  const role = claims?.role;
  const agencyId = claims?.agencyId;

  if (
    !claimUid || typeof role !== "string" || !AUTHORIZED_ROLES.includes(role as UserRole) ||
    typeof agencyId !== "string" || agencyId.trim().length === 0 || claims?.active !== true
  ) {
    return { state: "accessSetupRequired", identity: null };
  }

  return {
    state: "ready",
    identity: { uid: claimUid, role: role as UserRole, agencyId, active: true },
  };
}

export function buildPendingProfile(uid: string, input: { fullName: string; email: string; phone?: string; organisationName?: string }, now: number) {
  return {
    uid,
    id: uid,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || "",
    organisationName: input.organisationName?.trim() || "",
    status: "Pending" as const,
    createdAt: now,
    updatedAt: now,
  };
}
