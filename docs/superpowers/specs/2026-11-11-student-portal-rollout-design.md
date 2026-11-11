# Student Portal Stage-by-Stage Rollout Design

## Intent

Redesign and complete the student-facing CRM portal in small, reviewable stages, using the supplied Firmli CRM screenshots as the interaction and information-density reference. The work is for student users first; staff CRM screens remain outside this rollout except for the role separation needed to preserve their existing behavior.

Each stage is implemented and previewed on the local development server. This plan does not authorize or include production deployment.

## Constraints

- Preserve the existing Next.js App Router and student portal shell where practical.
- Do not use Firebase Cloud Functions or services that require a paid Blaze plan.
- Continue using existing IndexedDB-backed hooks and sync queue for offline-capable mutations.
- Do not claim persistence for workflows that are currently temporary or demo-only. Such actions must be clearly limited or deferred until a supported persistence path exists.
- Keep student data scoped to the signed-in student's record; do not mount staff-only views or queries for student sessions.
- Keep staff workflows unchanged except for targeted role-boundary or compatibility fixes required by a student page.
- Maintain responsive behavior for desktop and mobile widths.

## Architecture

The portal retains its current route structure and role-aware layout. Each student route renders a focused workspace component under `src/components/student-portal/`. Staff experiences remain separate components and are mounted only for non-student roles. Existing hooks remain the data boundary; student-scoped query parameters are used where supported by the current data model.

The shared student shell is not broadly redesigned as a separate project. It may receive narrowly scoped adjustments when necessary to support a staged page, and any such adjustment must preserve its role-aware navigation and existing route behavior.

## Stage Order

Stages follow the current student portal navigation and reachable service links:

1. Overview (`/dashboard`): audit the existing student hub and confirm its links and student data scope.
2. Documents (`/dashboard/documents`): audit the vault, checklist, verification states, and the distinction between persisted files and temporary upload UI.
3. Shortlisted Programs / Program Finder (`/dashboard/programs`): review and implement the student-facing program discovery and shortlist experience.
4. Applications (`/dashboard/admissions`): audit application list, stage progress, and read-only student permissions.
5. Conversations (`/dashboard/messages`): audit private student/adviser thread, offline behavior, and staff separation.
6. Counselling (`/dashboard/counsellings`): audit session history and the adviser contact/request path.
7. Reminders (`/dashboard/tasks`): audit student-scoped follow-ups and completion behavior.
8. Payments (`/dashboard/finance`): review the student-safe payment ledger and avoid exposing staff finance controls.
9. Visa guidance (`/dashboard/visa`): review the student checklist and any status updates against persisted data.
10. My profile (`/dashboard/profile`): review profile display/edit fields, validation, and save behavior.
11. Webinars and accommodation/services (`/dashboard/services`): review the linked student services and clearly distinguish available from unimplemented services.

Existing initial implementations are not assumed complete; each stage begins with a route and data-flow audit.

## Stage Workflow

For every stage:

1. Inspect the current route, components, hooks, and relevant types before editing.
2. Implement only that stage and any narrowly required shared-shell change.
3. Verify the route compiles and responds on the local dev server.
4. Run a targeted TypeScript check and `git diff --check`; report unrelated repository-wide failures separately.
5. Manually inspect desktop and narrow/mobile layouts and exercise the key route interactions.
6. Share the local preview URL and concise verification notes.
7. Stop for the user's review before starting the next stage.

Do not run a production build concurrently with the dev server when both would use the same `.next` directory. No production deployment is part of the stages.

## Completion Criteria

The portal stages are complete when all listed student routes have been audited and implemented to the agreed reference, student data/actions are scoped correctly, offline-capable actions use supported local persistence, unsupported actions do not claim success, responsive checks pass, and each stage has received user review in local preview.

## Out of Scope

- Staff CRM redesign or broad staff workflow changes.
- Production hosting configuration or deployment.
- Firebase Cloud Functions, Blaze-only features, and new paid communication integrations.
- Replacing the existing persistence architecture with a new backend.
- Building service modules that are currently unavailable; these may be presented as unavailable or deferred rather than simulated as operational.
