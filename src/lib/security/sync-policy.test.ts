import { describe, expect, it } from "vitest";
import { canStartProtectedSync, isSameTenantRecord, recordMatchesRemoteScopes, remoteCollectionScope, remoteCollectionScopes, syncFailureDecision, syncFailureKind } from "@/lib/security/sync-policy";
import type { TrustedIdentity } from "@/lib/security/auth-claims";

const identity: TrustedIdentity = { uid: "agent-a", role: "agent", agencyId: "agency-a", active: true };

describe("trusted sync policy", () => {
  it("requires a valid identity matching the authenticated claim identity", () => {
    expect(canStartProtectedSync(identity, identity)).toBe(true);
    expect(canStartProtectedSync(identity, null)).toBe(false);
    expect(canStartProtectedSync(identity, { ...identity, agencyId: "agency-b" })).toBe(false);
  });

  it("builds remote collection scopes from claims rather than local storage", () => {
    expect(remoteCollectionScope(identity, "leads")).toEqual({
      field: "assignedAgentId", value: "agent-a", additional: { field: "agencyId", value: "agency-a" },
    });
    expect(remoteCollectionScope(identity, "users")).toBeNull();
    expect(remoteCollectionScope({ ...identity, role: "admin" }, "students"))
      .toEqual({ field: "agencyId", value: "agency-a" });
    expect(remoteCollectionScope({ ...identity, role: "admin" }, "users"))
      .toEqual({ field: "agencyId", value: "agency-a" });
    expect(remoteCollectionScope({ ...identity, role: "admin" }, "applications"))
      .toEqual({ field: "agencyId", value: "agency-a" });
    expect(remoteCollectionScope({ ...identity, role: "agent" }, "applications")).toBeNull();
    expect(remoteCollectionScope({ ...identity, role: "student" }, "students"))
      .toEqual({ field: "userId", value: "agent-a", additional: { field: "agencyId", value: "agency-a" } });
  });

  it("subscribes to each authorized legacy lead assignment field within the agency", () => {
    expect(remoteCollectionScopes(identity, "leads")).toEqual([
      { field: "assignedAgentId", value: "agent-a", additional: { field: "agencyId", value: "agency-a" } },
      { field: "assigned_staff_id", value: "agent-a", additional: { field: "agencyId", value: "agency-a" } },
      { field: "ownerId", value: "agent-a", additional: { field: "agencyId", value: "agency-a" } },
    ]);
    expect(recordMatchesRemoteScopes(identity, "leads", { agencyId: "agency-a", ownerId: "agent-a" })).toBe(true);
    expect(recordMatchesRemoteScopes(identity, "leads", { agencyId: "agency-b", ownerId: "agent-a" })).toBe(false);
    expect(recordMatchesRemoteScopes(identity, "leads", { agencyId: "agency-a", ownerId: "agent-b" })).toBe(false);
    expect(recordMatchesRemoteScopes(identity, "leads", { agencyId: "agency-a", assignedAgentId: "agent-a" }, "assignedAgentId")).toBe(false);
    expect(recordMatchesRemoteScopes(identity, "leads", {
      agencyId: "agency-a", assignedAgentId: "agent-a", ownerId: "agent-a",
    }, "assignedAgentId")).toBe(true);
  });

  it("rejects tenant-mismatched queue records", () => {
    expect(isSameTenantRecord(identity, { agencyId: "agency-a" })).toBe(true);
    expect(isSameTenantRecord(identity, { agencyId: "agency-b" })).toBe(false);
    expect(isSameTenantRecord(identity, {})).toBe(false);
  });

  it("classifies permission denials for immediate failed-sync handling", () => {
    expect(syncFailureKind({ code: "permission-denied" })).toBe("permission-denied");
    expect(syncFailureKind({ code: "unavailable" })).toBe("retryable");
    expect(syncFailureDecision({ code: "permission-denied" }, 1)).toEqual({
      action: "fail", reason: "permission-denied",
    });
    expect(syncFailureDecision({ code: "unavailable" }, 1).action).toBe("retry");
  });
});
