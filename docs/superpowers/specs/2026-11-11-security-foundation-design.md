# Basechan Security Foundation Design

**Status:** Draft for user review

**Date:** 2026-11-11

## Intent

Establish trusted authentication and tenant isolation for Basechan while retaining static hosting, client-side Firebase use, and IndexedDB-first offline work. No Firebase Cloud Functions, Blaze-dependent functions, or CRM-hosted role-provisioning endpoint will be introduced. Destructive actions such as Delete all remain unavailable until the security rules are verified and deliberately rolled out.

## Current State

- `firestore.rules` currently allows public reads and writes on several named collections and through a recursive catch-all. App-level role checks and `agencyId` filtering do not enforce security against direct Firebase requests.
- `src/context/AuthContext.tsx` derives permissions from Firestore profile fields and has a `BSI_GLOBAL_DEFAULT` fallback. `src/services/firebase/baseService.ts` uses localStorage for agency filtering; localStorage is not a trusted authorization source.
- `src/app/login/page.tsx` queries the `users` collection before authentication by role, organization, email, and username. The public-user lookup must not remain after profile reads are restricted.
- `src/app/signup/page.tsx` checks username uniqueness in the `users` collection and writes role/status/agency fields directly. A self-authored profile must not grant access.
- `src/lib/db.ts` and `src/lib/sync.ts` define the offline queue and client Firestore synchronization. Firestore listeners cover a different set of collections than the IndexedDB schema; both must be inventoried before rules are tightened.
- `firebase.json` configures static hosting and Firestore rules; it has no Functions deployment. `next.config.ts` uses `output: 'export'`.
- Tracking API routes use the Admin SDK when configured, which bypasses Firestore rules. API routes are not part of the static export. Public token tracking is therefore not an active supported workflow in this security phase.
- Current source has no Firebase Storage upload/download use; this phase targets Auth and Firestore.

## Decisions

### Trusted Identity

Firebase Auth custom claims are the authorization source of truth:

- Required claims: `agencyId`, `role`, and `active`.
- Optional claims such as `branchId`, `agentId`, or `studentId` are added only when a specific rule needs them and the payload remains small.
- `request.auth.token` claims are used by Firestore rules. Profile fields such as `role`, `agencyId`, `status`, and `features` may inform display only; they never grant access.
- No claim or agency fallback is granted when claims are missing, invalid, inactive, or not yet refreshed. The app shows an access/setup state and does not perform protected remote or destructive actions.
- `superadmin` is a high-trust claim and is provisioned only through the local admin process. Agency `admin` is restricted to its claimed agency.

Firebase documents custom claims as Admin-SDK-managed access-control data, propagated in Auth tokens and checked by security rules: [Firebase custom claims](https://firebase.google.com/docs/auth/admin/custom-claims).

### Local Admin Provisioning

Create a local-only Admin SDK script for controlled claim assignment. It is not deployed and is never called by the web app.

- Dry-run is the default; mutation requires an explicit `--apply` flag.
- Each change identifies one UID, role, and agency; validate against an allowlist and print a redacted before/after summary.
- Preserve unrelated custom claims because the Admin SDK call replaces the custom-claims object.
- Support deactivation and claim removal; revoke refresh tokens when immediate access removal is required.
- Credentials come from an operator-controlled local environment/ADC and are never committed or shipped to the static client.
- Existing profile role/agency fields are not automatically trusted for bulk claim assignment because current rules allowed client writes. Existing users require an explicitly reviewed UID-to-role-to-agency mapping.

### Login and Signup

- Keep email/password as the sign-in method. Remove pre-auth user/organization queries. The optional Staff/Partner entry choice is verified against claims after authentication and is not an authorization check itself.
- Username is display-only, not a login credential. Remove pre-auth username lookup and public uniqueness lookup; existing username values may remain in profile records but do not affect access.
- Partner organization details are read only after authentication and only within the authorized agency.
- Self-signup may create a narrowly allowlisted Pending profile tied to the authenticated UID. It receives no privileged claims and cannot read CRM data until trusted provisioning grants an active role and agency.
- Passwords/passphrases are stored only in Firebase Auth. Remove or ignore any profile `passphrase` fields; do not copy credentials into Firestore.
- `AuthContext` reads claims from the signed-in user's ID token. The profile document supplies display fields only. Refresh the ID token after sign-in/provisioning and handle missing or stale claims explicitly.

### Firestore Rule Model

- Replace all public and catch-all grants with default-deny rules and explicit collection/subcollection matches.
- Every tenant record must have an `agencyId` matching the signed claim. Queries must constrain results so every possible returned document satisfies the rule; rules are not client-side filters.
- Document-level ownership/assignment checks additionally apply where records are personal or agent-assigned.
- Writes validate allowed fields and prohibit clients from changing privileged ownership, `agencyId`, role, or security state. New client-created records receive the agency from the trusted Auth context and rules reject mismatches.
- `superadmin` may cross agency boundaries. `admin` is limited to its own agency and cannot grant claims from the CRM.
- Profile list/read permissions are limited to the user's own profile and authorized same-agency staff workflows. Profile documents cannot be used as public username or organization directories.
- Unmapped roles and collections are denied until explicitly included in the reviewed access matrix.

Initial role boundaries:

| Role | Allowed boundary |
| --- | --- |
| `superadmin` | Cross-agency CRM access; claim provisioning remains outside the web app. |
| `admin` | Read/write within the claimed agency; cannot modify Auth claims or agency ownership. |
| `counselor`, `operations` | Manage agency leads, students, applications, tasks, activities, document metadata/requests, messages, and service requests; no cross-agency access. |
| `finance`, `accountant` | Manage agency invoices, payments, and commission records; read only student/application fields required for finance. |
| `agent`, `sub-agent` | Read/update only assigned leads/students/applications and their allowed related records within the agency. |
| `student` | Read own student/applications and allowed related messages/documents; narrowly scoped self-service writes only. |
| `parent` | Read linked dependent records and use explicitly allowed communication/document-request paths only. |
| `teacher` or unknown | Deny until a distinct workflow and permission set are approved. |

These role summaries are boundaries, not blanket grants. Before writing rules, create a reviewed collection-operation-role matrix covering every known Firestore root and nested path, including `users`, `students`, `tasks`, `activities`, `documents`, `settings`, `schools`, `invoices`, `notices`, `messages`, `branches`, `system_logs`, `leads`, `documentRequests`, `serviceRequests`, `commissionRules`, `commissionRecords`, `payments`, `schoolSearchLogs`, `attendance`, `tracking_tokens`, `import_batches`, and `applications`. Direct code references also include `counselling`, `chatRooms`, and `leads/{leadId}/transferHistory`. For every path, explicitly decide read/create/update/delete by role and field constraints; unresolved entries stay denied. Local-only stores (`sync_queue`, `failed_syncs`, and `sync_logs`) are not granted remote access unless a verified consumer requires a Firestore collection.

The current `student` and `parent` portal is preserved, not redesigned. Its own-record boundary must be tested against actual `userId`, `parentId`, and related-record fields. No blanket portal access is allowed.

### Static Hosting and Tracking

- Keep the Firebase static hosting target and client SDK; do not add Cloud Functions, server actions, or Blaze-only services.
- Public tracking-token generation, validation, and revocation remain Planned/unavailable in the active static build. Do not expose raw student records or public token reads as a workaround. Preserve source until a safe static-compatible design is separately approved.
- Do not call Admin SDK code from a browser path. Local provisioning is the only Admin SDK use in this design.

### Offline-First Behavior

- A signed-in user with valid active claims may continue supported local-first work. Each new/updated record includes the claimed `agencyId`; missing claims block protected mutations rather than inventing a default tenant.
- Firestore rules are the remote enforcement boundary. A rejected queued write is surfaced as failed sync and must not be shown as synced.
- Bulk Delete and Delete all stay disabled until the rules test suite passes and the rules rollout has been explicitly approved. Delete all is limited to the authorized user's agency dataset except for explicitly provisioned superadmin access.

## Migration and Rollout

1. Inventory all client reads/writes, sync listeners, nested collections, role checks, and local record shapes. Produce a collection-operation-role matrix before writing rules.
2. Run a read-only migration report for existing users and records. Report counts and missing/invalid `agencyId` without logging names, emails, tokens, or document contents.
3. Prepare a reviewed UID/role/agency mapping for existing accounts. Do not auto-promote based on profile fields.
4. Prepare an explicit agency mapping for records missing `agencyId`. Unresolvable records are quarantined from protected reads/writes until reviewed; they are not deleted or silently assigned to a default agency.
5. Add emulator rules tests for unauthenticated access, cross-agency access, inactive/missing claims, each role boundary, profile privilege escalation, pending signup, student/parent ownership, nested collections, and unknown collections.
6. Deploy the static client that reads Auth claims and no longer performs pre-auth user lookup. Provision reviewed claims through the local script.
7. After emulator tests and data/claim dry-runs pass, present the production Firestore rules change for a separate explicit approval. Do not roll back to public rules as a recovery strategy.

Firebase recommends exercising allow/deny cases with the Firestore Emulator and rules testing library before deployment: [Test Firestore Security Rules](https://firebase.google.com/docs/firestore/security/test-rules-emulator).

## Out of Scope

- Firebase Cloud Functions, Blaze-dependent functions, API endpoints, or hosted role-provisioning services.
- Production claims provisioning, production data migration, or production rules deployment without separate user approval.
- Public tracking links in static hosting.
- Student portal redesign, except preserving and securely scoping its existing own-record access.
- Firebase Storage policy changes until Storage usage is introduced and audited.
- Enabling Leads Delete all before security rules are verified.

## Acceptance Criteria

- Anonymous clients cannot read or write protected user, lead, student, financial, or operational collections.
- A user from another agency cannot query, read, create, update, or delete tenant data, even if they alter localStorage or client state.
- Missing, inactive, unknown, or stale role/agency claims fail closed; profile fields cannot grant privileges.
- A pending signup can access only its allowed pending profile and cannot enter CRM workflows before claim provisioning.
- Local Admin SDK provisioning is dry-run by default, limited to explicit UIDs/roles/agencies, preserves unrelated claims, and leaves no secret in the repo/client bundle.
- Emulator tests cover every active Firestore collection/subcollection and the approved role matrix, including student/parent ownership.
- A reviewed collection-operation-role matrix exists for all discovered Firestore paths; any unmapped path remains denied.
- Offline writes remain local-first; server permission failures remain visible as failed sync and never as successful sync.
- Tracking endpoints are not used by the active static site, and no public rule exposes student records.
- No production change is deployed as part of this design/spec review.

## Dependency on Leads Phase

The approved Phase 1 Leads spec depends on this foundation before any destructive remote action is active. Until security rules are implemented and their production rollout is approved, the Leads UI may present Delete all as Planned/disabled; local role checks alone are not sufficient authorization.
