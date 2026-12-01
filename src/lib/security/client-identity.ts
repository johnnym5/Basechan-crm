import { auth } from "@/lib/firebase";
import { resolveTrustedIdentity, type TrustedIdentity } from "@/lib/security/auth-claims";

export async function getCurrentTrustedIdentity(): Promise<TrustedIdentity | null> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous) return null;

  try {
    const result = await user.getIdTokenResult();
    const resolved = resolveTrustedIdentity(result.claims as Record<string, unknown>, null, user.uid);
    return resolved.state === "ready" ? resolved.identity : null;
  } catch {
    return null;
  }
}

export function identityMatches(
  expected: TrustedIdentity | null | undefined,
  actual: TrustedIdentity | null,
): actual is TrustedIdentity {
  return Boolean(expected && actual
    && expected.uid === actual.uid
    && expected.agencyId === actual.agencyId
    && expected.role === actual.role
    && expected.active === actual.active);
}
