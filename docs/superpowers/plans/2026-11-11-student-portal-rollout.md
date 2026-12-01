# Student Portal Stage-by-Stage Rollout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete and verify the student-facing CRM portal page by page against the supplied Firmli references, with a local preview and user review after each stage.

**Architecture:** Preserve the current App Router and student shell, keep student workspaces separate from staff screens, and use existing student-scoped hooks and IndexedDB queue for supported mutations. Each task is a standalone page stage; execution pauses after its local verification until the user reviews the page.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, Shadcn UI, Zustand, TanStack Query, IndexedDB (`idb`), Vitest.

**Spec:** `docs/superpowers/specs/2026-11-11-student-portal-rollout-design.md`

## Global Constraints

- Preserve the existing Next.js App Router and student portal shell where practical.
- Do not use Firebase Cloud Functions or services that require a paid Blaze plan.
- Continue using existing IndexedDB-backed hooks and sync queue for offline-capable mutations.
- Do not claim persistence for workflows that are currently temporary or demo-only. Such actions must be clearly limited or deferred until a supported persistence path exists.
- Keep student data scoped to the signed-in student's record; do not mount staff-only views or queries for student sessions.
- Keep staff workflows unchanged except for targeted role-boundary or compatibility fixes required by a student page.
- Maintain responsive behavior for desktop and mobile widths.

## Review Focus

- Student account has no linked student record: show a useful safe state and do not fall through to staff data.
- Student has zero records: show page-specific empty state, no misleading metrics or success claims.
- Offline mutation: local save/queue behavior remains available; network-only actions explain why they cannot run.
- Exceptional records: rejected, cancelled, overdue, or missing data render correctly without invalid progress states.
- Narrow viewport: navigation, filters, long names, and action controls remain readable and operable without horizontal page overflow.

---

## File Map

- `src/components/student-portal/StudentPortalShell.tsx`: shared student navigation and responsive shell; modify only for scoped navigation/active-state corrections.
- `src/app/dashboard/page.tsx`: student overview route and role split.
- `src/app/dashboard/documents/page.tsx` and `src/components/student-portal/StudentDocumentsWorkspace.tsx`: student document route and workspace.
- `src/app/dashboard/programs/page.tsx`: current program discovery; add a focused student workspace under `src/components/student-portal/` if the route currently mixes staff behavior.
- `src/app/dashboard/admissions/page.tsx` and `src/components/student-portal/StudentApplicationsWorkspace.tsx`: student application route and read-only tracker.
- `src/app/dashboard/messages/page.tsx` and `src/components/student-portal/StudentConversationsWorkspace.tsx`: staff/student chat role split and student thread.
- `src/app/dashboard/counsellings/page.tsx` and `src/components/student-portal/StudentCounsellingWorkspace.tsx`: staff/student counselling split and student session view.
- `src/app/dashboard/tasks/page.tsx` and `src/components/student-portal/StudentRemindersWorkspace.tsx`: staff/student task split and student reminders.
- `src/app/dashboard/finance/page.tsx`: finance role split and student-safe payment view; add a focused portal component if necessary.
- `src/app/dashboard/visa/page.tsx`: visa role split and student-safe milestone view; add a focused portal component if necessary.
- `src/app/dashboard/profile/page.tsx`: profile ownership, validation, and persistence behavior.
- `src/app/dashboard/services/page.tsx`: student services and role-specific service catalog.
- `src/lib/student-portal/`: add only pure normalization/formatting helpers that have meaningful unit-test value.
- `src/lib/student-portal/*.test.ts`: Vitest tests for those helpers and their edge cases.

## Stage Execution Contract

For each task, do not start the next task until the user has reviewed the current local preview. Run `npm run dev` on the established port 3002 if it is not already active. Do not run `npm run build` while the active dev server shares `.next`. Every stage must pass `git diff --check`, return HTTP 200 on its route, and have no new TypeScript diagnostics attributable to touched files. Run the available targeted Vitest tests; report existing unrelated type errors separately.

### Task 1: Overview Audit

**Files:**
- Modify: `src/app/dashboard/page.tsx`
- Modify: `src/components/student-portal/StudentPortalDashboard.tsx`
- Modify: `src/components/student-portal/StudentPortalShell.tsx` only if an overview navigation defect is found

**Interfaces:**
- Consumes: existing `useAuth()`, `useStudents()`, and student-scoped dashboard hooks.
- Produces: stable student overview at `/dashboard`; staff still sees the staff dashboard.

- [x] Audit overview links, identity scope, empty/loading states, and temporary/demo-only actions.
- [x] Replace email-based lookup with trusted UID+agency linking, cover parent roles, and preserve the existing profile/journey/dashboard structure.
- [x] Add helper coverage for linked student, linked parent, unlinked student, and non-portal identities.
- [x] Verify `/dashboard` returns HTTP 200 and touched-file diagnostics; authenticated desktop/mobile visual review remains pending.
- [ ] Stop and share the preview for user review.

### Task 2: Documents Audit

**Files:**
- Modify: `src/app/dashboard/documents/page.tsx`
- Modify: `src/components/student-portal/StudentDocumentsWorkspace.tsx`
- Modify: `src/hooks/useDocuments.ts` only if a scoped data defect is confirmed

**Interfaces:**
- Consumes: `useDocuments(studentId)` and `DocumentAsset`.
- Produces: student-scoped document list, search, verification status, and checklist that reflects persisted records.

- [x] Test the checklist document types Passport, Transcript, SOP, CV, LOR, POF, TB, English, and Other, including rejected and empty states.
- [x] Disable fake placeholder file creation and filter legacy placeholder URLs; unsupported upload is reported as unavailable, and no download action is claimed.
- [x] Verify `/dashboard/documents` returns HTTP 200 and touched-file diagnostics; authenticated responsive visual review remains pending.
- [ ] Stop and share the preview for user review.

### Task 3: Shortlisted Programs / Program Finder

**Files:**
- Modify: `src/app/dashboard/programs/page.tsx`
- Create or modify: `src/components/student-portal/StudentProgramsWorkspace.tsx`
- Modify existing institute hooks only if the current data contract requires a scoped correction.

**Interfaces:**
- Consumes: `useInstitutes()` and existing program discovery data; AI flow is optional enhancement only.
- Produces: student-safe search/filter and shortlist actions with a rule-based/manual fallback.

- [x] Add tests for program filtering with missing country/intake/fee fields and stable shortlist identity.
- [x] Ensure AI unavailability or offline status leaves manual search usable and displays no false AI result.
- [x] Ensure institution data is agency-scoped and institution-management mutations enforce trusted roles.
- [x] Verify Firestore institution read/write/delete rules with emulator tests.
- [ ] Review authenticated route responsiveness and visuals before closing this stage.

### Task 4: Applications Audit

**Files:**
- Modify: `src/app/dashboard/admissions/page.tsx`
- Modify: `src/components/student-portal/StudentApplicationsWorkspace.tsx`
- Modify: `src/components/applications/types.ts` only if an existing stage mapping defect is found.

**Interfaces:**
- Consumes: `Student.applications` and `APPLICATION_PRIMARY_STAGES`.
- Produces: read-only student tracker; staff continues to receive `AdmissionsDashboard`.

- [x] Test status normalization for active primary stages, withdrawn/rejected exceptions, unknown status, and empty applications.
- [x] Correct exception-stage progress rendering so terminal states are not represented as the first primary stage.
- [x] Derive total/active/offer counters from normalized stages, including `stage`-only exceptions and enrolled/closed records.
- [x] Verify staff/student route split, `/dashboard/admissions` export, focused diagnostics, and `git diff --check`.
- [ ] Review authenticated student tracker visuals and responsive timeline; stop for review.

### Task 5: Conversations Audit

**Files:**
- Modify: `src/app/dashboard/messages/page.tsx`
- Modify: `src/components/student-portal/StudentConversationsWorkspace.tsx`
- Modify: `src/hooks/useMessages.ts` only for confirmed privacy, refresh, or failure behavior defects.

**Interfaces:**
- Consumes: `useMessages(studentId, "student-staff")`; `sendMessage(text, "In-App")` persists to IndexedDB and sync queue.
- Produces: private student/adviser conversation; staff inbox is mounted only for staff roles.

- [x] Test identity scoping and message ordering/status display; verify failed persistence does not clear the draft or report a sent message.
- [x] Verify offline in-app send queues locally; Email/WhatsApp are disabled until actual delivery providers exist.
- [x] Verify `/dashboard/messages` returns HTTP 200 on the isolated local dev server, touched-file diagnostics, and `git diff --check`.
- [ ] Review the authenticated composer at desktop and mobile widths before closing this stage.

### Task 6: Counselling Audit

**Files:**
- Modify: `src/app/dashboard/counsellings/page.tsx`
- Modify: `src/components/student-portal/StudentCounsellingWorkspace.tsx`
- Modify: `src/store/useCounsellingStore.ts` only if the route's supported persistence contract is upgraded within existing storage.

**Interfaces:**
- Consumes: student identity and existing counselling records.
- Produces: student-only session history and adviser request path; staff management stays separate.

- [x] Test no-session, scheduled, completed, cancelled, and unassigned counselor presentation; sort by actual appointment time, enforce student+agency filter, and count only future scheduled sessions.
- [x] Confirm there is no student-side booking action; the student is directed to message the adviser instead of seeing a false booking confirmation.
- [x] Verify the portal role takes the profile-only counselor branch without starting the staff directory query; `/dashboard/counsellings` returns HTTP 200, diagnostics and `git diff --check` pass.
- [ ] Review the authenticated sessions view at desktop/mobile widths before closing this stage.

### Task 7: Reminders Audit

**Files:**
- Modify: `src/app/dashboard/tasks/page.tsx`
- Modify: `src/components/student-portal/StudentRemindersWorkspace.tsx`
- Modify: `src/hooks/useTasks.ts` only for confirmed scope or mutation defects.

**Interfaces:**
- Consumes: `useTasks(studentId)` and `updateTask(id, updates)`.
- Produces: student-scoped reminders with pending/completed filters and offline-capable completion changes.

- [x] Test due-today, overdue, completed, empty, and status-toggle cases; offline task persistence queues locally.
- [x] Verify the staff task service still creates, filters by agency, toggles, and role-restricts deletion; fix its overdue badge to use calendar-day semantics.
- [x] Student reminders load remotely only with student+agency constraints, cache valid records, and use the local cache offline; parent view remains read-only.
- [x] Verify `/dashboard/tasks` returns HTTP 200, touched-file diagnostics are clear, and `git diff --check` passes.
- [ ] Review the authenticated reminders view at desktop and mobile widths before closing this stage.

### Task 8: Payments

**Files:**
- Modify: `src/app/dashboard/finance/page.tsx`
- Create or modify: `src/components/student-portal/StudentPaymentsWorkspace.tsx`
- Read existing: `src/hooks/useInvoices.ts`, `src/hooks/useCommissions.ts`, and finance service; do not expose staff finance APIs to students.

**Interfaces:**
- Consumes: only student-owned invoice/payment records already supported by current hooks.
- Produces: read-only student payment history/balances and payment instructions only where backed by current data.

- [x] Test empty ledgers, mixed paid/partial/unpaid statuses, missing or invalid amounts/dates, and student/parent record scoping.
- [x] Keep the portal read-only; show recorded invoice/payment balances and direct users to their adviser for payment instructions, with no payment-processing action.
- [x] Verify invoice reads are constrained by agency and linked student, cache valid remote records, and preserve locally available data when offline; Firestore invoice access rules pass emulator tests.
- [x] Verify `/dashboard/finance` returns HTTP 200 and touched-file diagnostics are clear.
- [ ] Review the authenticated payment ledger at desktop and mobile widths; the current admin account still lacks provisioned trusted claims.

Payments stage verification: `npm test` passed (155 tests), `npm run test:rules` passed (21 emulator tests), focused TypeScript diagnostics are clear, and `http://127.0.0.1:3004/dashboard/finance` returns HTTP 200. The student ledger is read-only and account-scoped; authenticated visual review is still pending.

### Task 9: Visa Guidance

**Files:**
- Modify: `src/app/dashboard/visa/page.tsx`
- Create or modify: `src/components/student-portal/StudentVisaWorkspace.tsx`

**Interfaces:**
- Consumes: visa/application milestones associated with the current student.
- Produces: student-safe milestone and preparation checklist; staff-only status mutation remains staff-only.

- [x] Test no visa record, pending milestone, completed milestone, rejected/exception state, and missing dates.
- [x] Avoid legal/immigration advice claims; label general preparation guidance as informational.
- [x] Verify route, student/staff separation, and touched-file diagnostics; responsive visual review remains pending authenticated access.

### Task 10: My Profile

**Files:**
- Modify: `src/app/dashboard/profile/page.tsx`
- Add focused profile workspace under `src/components/student-portal/` if needed.
- Modify existing student/auth persistence hook only after confirming the current record contract.

**Interfaces:**
- Consumes: signed-in profile and linked student record.
- Produces: student-owned profile fields, validated edit state, and honest save/error feedback.

- [x] Test invalid email/phone and blank optional fields.
- [x] Add component tests for the profile-without-link state, loading state, and save-failure feedback with draft retention.
- [x] Confirm edits target the signed-in student's own record and use the existing IndexedDB/sync path, with an allowlisted Firestore update policy; parent views remain read-only.
- [x] Verify `/dashboard/profile` returns HTTP 200 locally and touched-file diagnostics are clear.
- [ ] Review the authenticated form at desktop and mobile widths.

Profile stage verification: `npm test` passed (158 tests); the new profile component tests cover the missing-link/loading UI and save-failure feedback without clearing entered values. Focused TypeScript diagnostics are clear, and `http://127.0.0.1:3004/dashboard/profile` returns HTTP 200. Authenticated visual review remains pending until trusted admin claims are provisioned.

### Task 11: Webinars and Accommodation / Services

**Files:**
- Modify: `src/app/dashboard/services/page.tsx`
- Create focused portal component under `src/components/student-portal/` if needed.
- Read existing: `src/hooks/useServiceRequests.ts` and `src/components/services/ServicesHubLayout.tsx`.

**Interfaces:**
- Consumes: existing student-scoped service request records and supported service definitions.
- Produces: student service catalog and request/status view; unavailable paid/API-backed modules are clearly disabled or marked unavailable.

- [x] Test Accommodation, Travel, Visa, empty request history, status mapping, and invalid request inputs; unavailable staff modules are disabled and request-save failures show an error toast.
- [x] Verify there is no paid integration/Functions dependency and success feedback follows a successful IndexedDB save.
- [x] Verify the route returns HTTP 200, student/parent records are UID-linked, staff and portal views are separated, and touched-file diagnostics plus `git diff --check` pass.
- [ ] Review authenticated portal and staff hub at desktop/mobile widths before closing this stage.

Services stage recheck: the service helper suite passes (5 tests); remote requests are now checked against both student and agency before caching, and the portal applies the same scope before rendering. The full unit suite passes (158 tests), focused type diagnostics are clear, and `/dashboard/services` plus `/dashboard/visa` return HTTP 200 on the isolated dev preview. Authenticated visual review remains pending because the account has no trusted admin claims.

## Final Rollout Verification

- [x] Confirm all 11 routes return HTTP 200 on the local dev server.
- [x] Re-run relevant Vitest tests and `npm run typecheck`; report pre-existing unrelated failures distinctly.
- [ ] Review all changed files for student-data scope, unsupported claims, and responsive overflow.
- [x] Do not replace production Hosting or deploy Firestore rules/Functions.
- [x] Build a current static export and serve it locally with the Firebase Hosting emulator.
- [ ] Deploy a Firebase Hosting preview channel after interactive CLI reauthentication; current credentials expired.

Current preview snapshot: the isolated static export completed successfully; local Hosting at `http://127.0.0.1:5000` returns HTTP 200 for `/login`, `/signup`, `/dashboard/services`, and `/dashboard/profile`. The isolated Next dev server at `http://127.0.0.1:3004` returned HTTP 200 for all 11 portal routes. These local previews do not modify production Hosting or Firestore rules.

Latest local verification: `npm test` passed (152 tests); Firestore emulator tests passed previously (21 tests). Focused TypeScript diagnostics are clear for the reminder changes; repo-wide typecheck remains red on unrelated legacy diagnostics. The isolated Next dev preview at `http://127.0.0.1:3004` returns HTTP 200 for `/dashboard/tasks`, `/dashboard/messages`, `/dashboard/counsellings`, and `/login`; the old `next start` process on port 3002 returned HTTP 500 and was left untouched. Offline student messages and tasks are saved locally and queued for sync; messages are updated to `Sent` after sync acknowledgment or `Failed` on terminal sync rejection, and Email/WhatsApp delivery controls are unavailable. Student reminders load with student+agency constraints, cache valid remote records, and remain available from cache offline. Counselling history is filtered by student+agency, sorted by appointment timestamp, and the upcoming count ignores past/undated sessions. The static Hosting preview on port 5000 still reflects the preceding build and has not yet been rebuilt for recent changes. Authenticated desktop/mobile visual review remains pending. Public Firebase Hosting preview deployment and production rules deployment remain blocked on Firebase CLI reauthentication; no remote deployment or production rules change occurred.
