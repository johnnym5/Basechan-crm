import { AUTHORIZED_ROLES } from "../../src/lib/security/auth-claims";

export interface RequestedClaims {
  uid: string;
  role: string;
  agencyId: string;
  active: boolean;
}

export interface ClaimsAdminAdapter {
  getUser(uid: string): Promise<{ uid: string; customClaims?: Record<string, unknown> }>;
  setCustomUserClaims(uid: string, claims: Record<string, unknown>): Promise<unknown>;
}

export interface ClaimsUpdatePreview {
  uid: string;
  role: string;
  agencyId: string;
  active: boolean;
  preservedClaimCount: number;
}

function validateRequestedClaims(requested: RequestedClaims) {
  if (!requested || typeof requested.uid !== "string" || !/^[^\s]{1,128}$/.test(requested.uid)) {
    throw new Error("UID is required and must be a valid identifier.");
  }
  if (!AUTHORIZED_ROLES.includes(requested.role as (typeof AUTHORIZED_ROLES)[number])) {
    throw new Error("Unsupported role.");
  }
  if (typeof requested.agencyId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{1,127}$/.test(requested.agencyId)) {
    throw new Error("Agency ID is required and must be a valid identifier.");
  }
  if (typeof requested.active !== "boolean") throw new Error("Active state is required.");
}

export function planClaimsUpdate(current: Record<string, unknown>, requested: RequestedClaims): ClaimsUpdatePreview {
  validateRequestedClaims(requested);
  const reserved = new Set(["uid", "role", "agencyId", "active"]);
  const preservedClaimCount = Object.keys(current || {}).filter((key) => !reserved.has(key)).length;
  return {
    uid: requested.uid,
    role: requested.role,
    agencyId: requested.agencyId,
    active: requested.active,
    preservedClaimCount,
  };
}

export async function applyClaimsUpdate(adapter: ClaimsAdminAdapter, requested: RequestedClaims, apply: boolean) {
  const user = await adapter.getUser(requested.uid);
  if (user.uid !== requested.uid) throw new Error("Loaded user UID did not match the explicit target UID.");
  const current = user.customClaims || {};
  const preview = planClaimsUpdate(current, requested);
  if (apply) {
    await adapter.setCustomUserClaims(requested.uid, {
      ...current,
      role: requested.role,
      agencyId: requested.agencyId,
      active: requested.active,
    });
  }
  return { ...preview, applied: apply };
}
