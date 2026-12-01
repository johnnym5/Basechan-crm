import { describe, expect, it, vi } from "vitest";
import { applyClaimsUpdate, planClaimsUpdate, type ClaimsAdminAdapter } from "./claims-core";
import { runClaimsProvisioning } from "./set-user-claims";

const requested = { uid: "uid-1", role: "counselor", agencyId: "agency-a", active: true };

function fakeAdapter(currentClaims: Record<string, unknown>): ClaimsAdminAdapter & { setCustomUserClaims: ReturnType<typeof vi.fn> } {
  return {
    getUser: vi.fn(async () => ({ uid: requested.uid, customClaims: currentClaims })),
    setCustomUserClaims: vi.fn(async () => undefined),
  };
}

describe("local claims provisioning", () => {
  it("does not write during dry-run", async () => {
    const adapter = fakeAdapter({ unrelated: "keep" });
    const result = await applyClaimsUpdate(adapter, requested, false);
    expect(adapter.setCustomUserClaims).not.toHaveBeenCalled();
    expect(result.applied).toBe(false);
  });

  it("requires the explicit apply flag before writes", async () => {
    const adapter = fakeAdapter({});
    await expect(applyClaimsUpdate(adapter, requested, false)).resolves.toMatchObject({ applied: false });
    expect(adapter.setCustomUserClaims).not.toHaveBeenCalled();
  });

  it("preserves unrelated claims when explicitly applied", async () => {
    const adapter = fakeAdapter({ unrelated: "keep", feature: 7 });
    const result = await applyClaimsUpdate(adapter, requested, true);
    expect(adapter.setCustomUserClaims).toHaveBeenCalledWith("uid-1", {
      unrelated: "keep", feature: 7, role: "counselor", agencyId: "agency-a", active: true,
    });
    expect(result).toMatchObject({ applied: true, preservedClaimCount: 2 });
  });

  it("rejects unknown roles, malformed UIDs and empty agency IDs", () => {
    expect(() => planClaimsUpdate({}, { ...requested, role: "root" })).toThrow("Unsupported role");
    expect(() => planClaimsUpdate({}, { ...requested, uid: " " })).toThrow("UID is required");
    expect(() => planClaimsUpdate({}, { ...requested, agencyId: " " })).toThrow("Agency ID is required");
  });

  it("never includes unrelated claim values or credential data in the preview", () => {
    const preview = planClaimsUpdate({ apiKey: "private-secret", unrelated: "sensitive" }, requested);
    const text = JSON.stringify(preview);
    expect(text).not.toContain("private-secret");
    expect(text).not.toContain("sensitive");
    expect(text).toContain('"preservedClaimCount":2');
  });

  it("refuses to run outside an explicitly configured local Auth Emulator", async () => {
    const priorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
    const priorProject = process.env.GCLOUD_PROJECT;
    delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
    process.env.GCLOUD_PROJECT = "production-project";
    try {
      await expect(runClaimsProvisioning([
        "--uid", "uid-1", "--role", "counselor", "--agency", "agency-a", "--active", "--apply",
      ])).rejects.toThrow("local emulator");
    } finally {
      if (priorHost === undefined) delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
      else process.env.FIREBASE_AUTH_EMULATOR_HOST = priorHost;
      if (priorProject === undefined) delete process.env.GCLOUD_PROJECT;
      else process.env.GCLOUD_PROJECT = priorProject;
    }
  });
});
