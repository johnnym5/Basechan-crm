import { identityMatches } from "@/lib/security/client-identity";
import type { TrustedIdentity } from "@/lib/security/auth-claims";

const BROAD_STAFF = new Set(["admin", "superadmin", "counselor", "operations"]);
const FINANCE_STAFF = new Set(["finance", "accountant"]);
const AGENT_STAFF = new Set(["agent", "sub-agent"]);

export interface RemoteCollectionScope {
  field: "agencyId" | "userId" | "parentId" | "assignedAgentId" | "assigned_staff_id" | "ownerId";
  value: string;
  additional?: { field: "agencyId" | "userId" | "parentId" | "assignedAgentId" | "assigned_staff_id" | "ownerId"; value: string };
}

export function canStartProtectedSync(expected: TrustedIdentity | null | undefined, actual: TrustedIdentity | null) {
  return identityMatches(expected, actual);
}

export function remoteCollectionScope(identity: TrustedIdentity, store: string): RemoteCollectionScope | null {
  if (store === "users" && ["admin", "superadmin"].includes(identity.role)) {
    return { field: "agencyId", value: identity.agencyId };
  }

  if (BROAD_STAFF.has(identity.role)) {
    const allowed = new Set([
      "students", "leads", "applications", "tasks", "activities", "documents", "settings", "schools", "invoices",
      "notices", "messages", "branches", "documentRequests", "serviceRequests", "commissionRules",
      "commissionRecords", "attendance", "counsellingSessions",
    ]);
    if (store === "system_logs" && ["admin", "superadmin"].includes(identity.role)) {
      return { field: "agencyId", value: identity.agencyId };
    }
    return allowed.has(store) ? { field: "agencyId", value: identity.agencyId } : null;
  }

  if (FINANCE_STAFF.has(identity.role)) {
    return ["schools", "invoices", "commissionRules", "commissionRecords"].includes(store)
      ? { field: "agencyId", value: identity.agencyId }
      : null;
  }

  if (AGENT_STAFF.has(identity.role)) {
    return ["students", "leads"].includes(store)
      ? { field: "assignedAgentId", value: identity.uid, additional: { field: "agencyId", value: identity.agencyId } }
      : null;
  }

  if (identity.role === "student") {
    return store === "students"
      ? { field: "userId", value: identity.uid, additional: { field: "agencyId", value: identity.agencyId } }
      : null;
  }

  if (identity.role === "parent") {
    return store === "students"
      ? { field: "parentId", value: identity.uid, additional: { field: "agencyId", value: identity.agencyId } }
      : null;
  }

  return null;
}

export function remoteCollectionScopes(identity: TrustedIdentity, store: string): RemoteCollectionScope[] {
  if (AGENT_STAFF.has(identity.role) && store === "leads") {
    const assignmentFields = ["assignedAgentId", "assigned_staff_id", "ownerId"] as const;
    return assignmentFields.map(field => ({
      field,
      value: identity.uid,
      additional: { field: "agencyId", value: identity.agencyId },
    }));
  }

  const scope = remoteCollectionScope(identity, store);
  return scope ? [scope] : [];
}

export function recordMatchesRemoteScopes(
  identity: TrustedIdentity,
  store: string,
  record: Record<string, unknown>,
  exceptField?: RemoteCollectionScope["field"],
) {
  return remoteCollectionScopes(identity, store).some(scope => scope.field !== exceptField
    &&
    record[scope.field] === scope.value
      && (!scope.additional || record[scope.additional.field] === scope.additional.value),
  );
}

export function isSameTenantRecord(identity: TrustedIdentity, record: { agencyId?: unknown }) {
  return record.agencyId === identity.agencyId;
}

export function syncFailureKind(error: unknown): "permission-denied" | "retryable" {
  return typeof error === "object" && error !== null && "code" in error
    && (error as { code?: unknown }).code === "permission-denied"
    ? "permission-denied"
    : "retryable";
}

export function syncFailureDecision(error: unknown, retryCount: number) {
  const kind = syncFailureKind(error);
  return kind === "permission-denied"
    ? { action: "fail" as const, reason: kind }
    : retryCount >= 3
      ? { action: "fail" as const, reason: "sync-failed" as const }
      : { action: "retry" as const, reason: kind };
}
