# Security Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish fail-closed Firebase Auth and Firestore tenant authorization without Cloud Functions, Blaze-dependent services, or a production rollout in this implementation pass.

**Architecture:** Firebase Auth ID-token custom claims (`agencyId`, `role`, `active`) become the trusted authorization context. The static client reads claims and uses Firestore rules; a local-only Admin SDK utility supports reviewed claims provisioning. The work inventories and tests every active collection before any production rules deployment.

**Subsequent auth UI update:** Login now infers the requested account category from the company domain, the designated counselor mailbox, an agency-scoped `partnerAgentWhitelist` entry, or the student default. The whitelist is classification metadata only; it cannot mint Firebase claims. Any new or unclaimed account remains pending until trusted role/agency claims are provisioned. The new collection is listed in the access matrix and covered by emulator tests; production rules remain undeployed.

**Tech Stack:** Next.js 15 static export, React 19, Firebase Auth/Firestore client SDK, Firebase Admin SDK for local tooling only, Firestore Emulator and rules-unit-testing.

**Spec:** `docs/superpowers/specs/2026-11-11-security-foundation-design.md`

## Global Constraints

- Do not add Firebase Cloud Functions, Blaze-dependent functions, server actions, hosted endpoints, or a CRM-hosted claims service.
- Keep static export hosting and IndexedDB-first local writes.
- Production claims provisioning, data migration, and Firestore rules deployment require separate explicit user approval; do not perform them in this plan.
- Missing, stale, inactive, unknown, or unmapped identity/path must fail closed.
- Do not trust profile or localStorage role/agency values for authorization.
- Do not include credentials or secrets in source, logs, or browser bundles.
- Keep existing student/parent portal behavior, but limit it to verified linked records.

## Review Focus

- **Existing records lack `agencyId`:** migration report identifies counts only; records remain quarantined until reviewed. Test the report emits no PII.
- **Custom claims are missing or stale:** protected UI and remote writes fail closed, with explicit setup/refresh state. Test AuthContext claim refresh and invalid-claim cases.
- **Client forges profile/localStorage role or agency:** rules deny cross-agency access and privilege escalation. Test profile mutations and forged tenant filters.
- **Unknown collection or nested path:** default deny. Test a path absent from the reviewed matrix.
- **Offline queued write is rejected remotely:** operation remains visible as failed sync, not synced. Test permission-denied queue handling.

---

## File Structure

- `docs/superpowers/security/firestore-access-matrix.md`: reviewed collection/subcollection and role-operation allowlist.
- `scripts/security/report-firebase-tenancy.ts`: read-only, PII-free inventory report for existing accounts/records and tenancy gaps.
- `scripts/security/set-user-claims.ts`: local-only Admin SDK claim preview/apply utility.
- `firestore.rules`: explicit default-deny rules derived from the matrix.
- `firestore.rules.test.ts`: emulator tests for anonymous, role, tenant, ownership, nested-path, and unknown-path access.
- `firebase.json`, `package.json`, `package-lock.json`: emulator test configuration and scripts only; no Functions deployment target.
- `src/context/AuthContext.tsx`: claim-derived active identity and explicit missing/invalid state.
- `src/app/login/page.tsx`, `src/app/signup/page.tsx`: remove pre-auth directory queries and privilege-bearing self-signup.
- `src/lib/sync.ts`, `src/services/firebase/baseService.ts`: gate remote sync/query behavior on trusted identity and surface rejected syncs.
- Relevant login/signup/auth/sync tests alongside their modules.

## Task 1: Inventory Firebase Access and Define the Matrix

**Files:**
- Create: `docs/superpowers/security/firestore-access-matrix.md`
- Create: `vitest.config.ts`, `src/test/setup.ts`
- Modify: `package.json`, `package-lock.json`
- Inspect: Firestore refs/listeners in `src/`, `firestore.rules`, and profile/record types.

**Interfaces:**
- Produces a row for every collection and nested path with operations (`get/list/create/update/delete`), roles, agency/assignment/ownership predicate, protected fields, and disposition.
- Unresolved or unreferenced paths are denied; discovered collections include every path named in the security spec.

- [x] **Step 1: Enumerate client Firestore access sites**

Record each read/write/listener and its call path; include nested collections and all sync listeners. Do not change runtime code.

- [x] **Step 2: Add the shared Vitest harness**

Add Vitest and the React plugin with jsdom, alias configuration, shared setup, and the `npm test` script. Keep Firebase Emulator dependencies for Task 5 so rules testing remains isolated.

- [x] **Step 3: Write matrix tests/checks**

Add a lightweight validation script or test requiring each discovered root/path to have an explicit disposition and rejecting wildcard/catch-all grants.

- [x] **Step 4: Complete the reviewed matrix**

Resolve each path-operation-role against the approved role boundaries. Keep unclear student/parent link shapes denied pending verified fields; no implied grants from table summaries.

- [x] **Step 5: Verify inventory completeness**

Run the validator and compare against all direct refs, sync listeners, nested refs, and schema stores. Expected: every discovered path accounted for; no unknown path receives allow.

## Task 2: Add a PII-Free Read-Only Tenancy Audit

**Files:**
- Create: `scripts/security/report-firebase-tenancy.ts`
- Test: `scripts/security/report-firebase-tenancy.test.ts`

**Interfaces:**
- `buildTenancyReport(input): TenancyReport` summarizes counts by collection and missing/invalid agency assignment without names, emails, tokens, or record contents.
- CLI defaults to read-only; it must not mutate Firestore.

- [x] **Step 1: Write failing report tests**

Test `reportsMissingAgencyCountsWithoutPii`, `doesNotMutateInputRecords`, and `rejectsUnexpectedCollectionInput`.

- [x] **Step 2: Run tests and confirm failure**

Run: `npm test -- scripts/security/report-firebase-tenancy.test.ts`

Expected: FAIL because report builder/test runner is absent.

- [x] **Step 3: Implement report builder and safe CLI output**

Load credentials only from local ADC/operator environment; enumerate allowlisted collections; print aggregate counts and per-path errors without document payloads.

- [x] **Step 4: Run report tests and dry-run against emulator**

Run unit tests and emulator report. Expected: aggregate-only output and no writes.

## Task 3: Harden Login, Signup, and Auth Context

**Files:**
- Modify: `src/context/AuthContext.tsx`
- Modify: `src/app/login/page.tsx`
- Modify: `src/app/signup/page.tsx`
- Test: adjacent AuthContext/login/signup tests.

**Interfaces:**
- `AuthContext` exposes authenticated identity, validated `agencyId`, normalized role, `active`, and explicit `claimsLoading | ready | accessSetupRequired` state.
- Profile document provides display data only and never overrides claims.

- [x] **Step 1: Add failing auth tests**

Cover `missingClaimsFailClosed`, `inactiveClaimBlocksProtectedAccess`, `profileRoleCannotElevateClaims`, `loginDoesNotQueryUsersBeforeAuth`, and `signupCreatesPendingNonPrivilegedProfile`.

- [x] **Step 2: Verify expected failures**

Run the focused auth tests; expected: failure on current fallback/profile-authority behavior.

- [x] **Step 3: Remove pre-auth user/organization/username lookups**

Retain email/password sign-in. Validate staff/partner entry mode only after sign-in using claims. Make username display-only. Signup may create only the authenticated UID's minimal pending profile and cannot write role, active, agency, or claims.

- [x] **Step 4: Derive protected identity from ID-token claims**

Remove global tenant fallback; refresh token claims on sign-in and handle missing, inactive, stale, or malformed values with a non-authorized state.

- [x] **Step 5: Run focused tests and touched-file typecheck**

Expected: all auth tests pass; no new TypeScript errors in touched auth modules.

## Task 4: Implement Local-Only Claims Provisioning

**Files:**
- Create: `scripts/security/set-user-claims.ts`
- Test: `scripts/security/set-user-claims.test.ts`
- Modify only if necessary: `package.json`, `package-lock.json`.

**Interfaces:**
- `planClaimsUpdate(current, requested): ClaimsUpdatePreview` validates UID, allowlisted role, agency policy, and preserves unrelated claims.
- CLI is dry-run by default; mutation requires `--apply` and explicit UID/role/agency arguments or reviewed manifest.

- [x] **Step 1: Write failing claim utility tests**

Cover `dryRunDoesNotWrite`, `applyRequiresExplicitFlag`, `preservesUnrelatedClaims`, `rejectsUnknownRoleOrAgency`, and `neverPrintsCredentialData`.

- [x] **Step 2: Run tests and confirm failure**

Run: `npm test -- scripts/security/set-user-claims.test.ts`

- [x] **Step 3: Implement preview/apply CLI using Admin SDK locally**

Require local credentials; never import this module from `src/`; redact output. Do not provide any production identity list in the repository.

- [x] **Step 4: Verify dry-run and explicit apply guard**

Use a fake Admin SDK adapter in tests. Expected: no write without `--apply`, preserved claims with apply, and no credentials in output.

## Task 5: Replace Firestore Rules with Default-Deny Policy

**Files:**
- Modify: `firestore.rules`
- Test: `firestore.rules.test.ts`
- Modify: `firebase.json`, `package.json`, `package-lock.json` for emulator testing dependencies/configuration and `test:rules` script.

**Interfaces:**
- Every `allow` predicate is derived from Task 1 matrix and validates claims, agency, ownership/assignment, and immutable security fields.
- No recursive wildcard grant, catch-all allow, or profile-based privilege check.

- [x] **Step 1: Write emulator tests for anonymous and cross-tenant access**

Cover `anonymousCannotReadOrWriteProtectedCollections`, `agencyAUserCannotReadOrWriteAgencyBRecords`, and `forgedClientAgencyDoesNotGrantAccess` for all active collection groups.

- [x] **Step 2: Write role and ownership matrix tests**

Cover each approved role's allowed and denied operations, pending signup, inactive/missing claims, student/parent ownership, nested records, immutable agency/role fields, and unknown paths.

- [ ] **Step 3: Run tests against current rules and confirm failure**

Run: `npm run test:rules`.

Expected: current permissive rules fail the deny assertions.

- [x] **Step 4: Implement explicit rules**

Encode only the matrix. Unknown roles, fields, and collections deny. Preserve no production deployment command in this task.

- [x] **Step 5: Run complete emulator suite**

Run: `npm run test:rules`.

Expected: all approved grants pass, all denied cases fail, and no active path is untested.

## Task 6: Gate Sync and Remote Data Access on Claims

**Files:**
- Modify: `src/lib/sync.ts`
- Modify: `src/services/firebase/baseService.ts`
- Tests: adjacent sync/service tests.

**Interfaces:**
- Protected Firebase listeners/writes start only for validated active claims; local IndexedDB reads/writes remain available under the offline-first policy.
- Permission-denied operations move to failed-sync state and are never reported as synced.

- [x] **Step 1: Add failing sync tests**

Cover `missingClaimsDoNotStartProtectedListeners`, `offlineLocalWriteStillQueues`, `permissionDeniedQueueOperationBecomesFailedSync`, and `agencyQueryUsesClaimedAgency`.

- [x] **Step 2: Implement claims-gated remote sync and failure visibility**

Use AuthContext identity, not localStorage, for remote query agency. Keep local persistence independent from remote success.

- [x] **Step 3: Run focused sync tests and touched typecheck**

Expected: offline writes remain local, invalid identities make no protected remote call, and denied writes surface failure.

## Task 7: Migration Dry-Runs and Release Gate

**Files:**
- Modify: security scripts/tests and `docs/superpowers/security/firestore-access-matrix.md` as needed.

- [x] **Step 1: Run all security unit and emulator tests**

Expected: pass with no production project selected.

- [x] **Step 2: Run PII-free audit and claims preview**

Review missing agency mappings, duplicate/malformed identities, and proposed claims manually; do not auto-map or mutate production.

- [x] **Step 3: Review static build and auth compatibility**

Run `npm run typecheck` (record existing unrelated errors) and `npm run build`; verify no Admin SDK enters client output and static export still builds.

- [x] **Step 4: Stop before production operations**

Provide the rules diff, emulator report, PII-free migration counts, and claim preview for user review. Production claim assignment, data migration, and rules deployment are not authorized by plan approval.

## Completion Gate

Security Foundation is ready for a separate rollout decision only when the matrix is complete, all emulator tests pass, AuthContext fails closed, rejected syncs remain visible, and dry-run reports are reviewed. Delete all remains disabled until production rules rollout is separately approved.
