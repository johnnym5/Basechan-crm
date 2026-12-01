# Basechan Student CRM Redesign: Phase 1 Leads

**Status:** Draft for user review

**Date:** 2026-11-11

## Intent

Redesign Basechan into a staff-facing study-abroad agency CRM that is easy for Firmli users to recognize and learn. Use Firmli screenshots supplied by the user as workflow and layout references, while retaining Basechan branding and adapting the interface responsively. Deliver the product in phases, beginning with the Leads page and its supporting shell. The student-facing portal and the later Student Details experience are not part of this phase.

## Agreed Product Scope

The core agency workflow is:

1. Capture and manage enquiries.
2. Assign and follow up with leads.
3. Counsel and qualify a lead, then convert it to a student without losing history.
4. Manage one or more institution applications per student.

The student record is the eventual case center for notes, communications, documents, tasks, and reminders. Application records carry their own institution, program, intake, stage, deadline, checklist, and outcome. Roles and permissions support staff workflows. A lightweight overview supports daily work.

The core product roadmap includes Overview, Leads, Students, Applications, Daily Tasks, and Settings. Phase 1 activates the shell and Leads workflow; each other area remains labeled Planned until its phase ships.

## Phased Navigation

The sidebar follows the grouped, searchable, branded navigation pattern in the Firmli screenshots. Show the full known feature map from the beginning. Working and authorized modules are active; modules not yet implemented are visibly labeled **Planned** and are non-interactive. Do not render dead links or imply unfinished integrations are usable.

Known groups and visible items:

- **Dashboards:** Dashboard.
- **Recruitment & Enrolment:** Students, Applications, Program Finder, Counsellings, AI Advisor.
- **Work and Collaboration:** Colabli, Daily Tasks.
- **Marketing & Campaigns:** Marketing, Webinars.
- **Operations & Services:** Services, Accommodations.
- **Partners & Institutions:** Agentli, Firmli Institution Hub, Institution Hub, Contract Management, Vendors.
- **Finance & Commissions:** Master Commissions, Transactions. The supplied screenshots do not show the full group; additional items require later reference screenshots.
- **Communication & Support:** Quick Com, Tickets, Updates.
- **Knowledge & Training:** Knowledge Base, Portal Training.
- **Administration:** Masters, Settings.

The shell includes the Firmli-inspired logo/header region, menu search, primary Add Application shortcut, What's New entry, grouped navigation, active pill, and a scrollable rail. Visibility remains permission-aware. The full known map stays visible throughout rollout. Since Applications is not implemented in Phase 1, Add Application is shown as Planned and disabled until its workflow is delivered.

## Phase 1: Leads Page

### Route and Legacy Compatibility

- `/dashboard/leads` becomes the canonical operational Leads page.
- The current analytics experience at `/dashboard/leads` must not be discarded; move it to a clearly named reports destination (proposed `/dashboard/reports/leads`) and preserve existing links through a compatibility redirect where appropriate.
- `/dashboard/leads-management` becomes a compatibility redirect to the canonical Leads page after all callers are checked.
- Existing profile deep-links under `/dashboard/leads-management/profile` remain available until the separate Student Details design and migration are approved.
- Update navigation and internal links to the canonical routes only as each destination is verified.

### Page Structure

Use a familiar Firmli-inspired shell with a compact left navigation, page title, and toolbar. Keep the supplied lead-card composition as the visual default rather than replacing it with a spreadsheet-only table. Adapt card density to available space; do not shrink text to fit.

Toolbar controls:

- Lead/business view selector where the existing data supports it.
- Search over lead identity and supported CRM fields.
- Filter controls, including lead stage and flagged/hot status where available.
- Bulk Import, Download CSV, and Create Lead actions.
- Source tabs **All**, **Organic**, and **In Organic**, with counts. All and Organic are active in the first phase. In Organic remains visible as Planned until paid or API-driven lead-source services are implemented.

Lead-card content prioritizes:

- Name, student/reference ID, hot indicator, B2B/B2C classification, and current stage.
- Contact details.
- Academic background and test score.
- Destination/intake/area-of-interest preferences.
- Tags and related services.
- Application status summary when one exists.
- Created date/by, assigned staff, and source/campaign attribution.
- Contextual row actions, including opening Student Details. The detailed profile itself is deferred to the next phase.

On wide screens, show the expanded information groups seen in the reference. As available width decreases, compact the cards and progressively disclose secondary fields. On small touch screens, stack key fields and expose secondary fields and actions through explicit expand/overflow controls. Preserve readable type and stable action targets.

### Interactions and Selection

- Search, source tabs, stage filters, and flagged/hot filters compose predictably; counts reflect the relevant source grouping.
- Staff can update a lead's stage from its card without opening the profile.
- Right-click on desktop opens a context menu containing **Select**; the keyboard context-menu key or Shift+F10 provides an accessible equivalent. Long-press on touch devices opens the equivalent menu. Selection affordances remain hidden until selection mode is used.
- With one selected lead, show a page-level action bar with **Edit**, **Delete**, and **Compare**. Compare enters a compare-pick flow so the selected lead can be paired with another lead.
- With multiple leads selected, show a page-level bulk action bar with selection count and actions: **Select all on page**, **Select all matching leads**, **Batch edit**, **Batch delete**, and **Delete all**. Delete all is visible only as a disabled **Planned** action until the Security Foundation gate is met.
- “Select all matching leads” means the full filtered result set, not only the visible page. Display the scope and count before destructive confirmation.
- Batch delete and Delete all require a confirmation dialog. Delete all is permission-gated, states that it affects the entire lead dataset, and requires an explicit second confirmation. Do not make it a row-level action.
- Pagination includes visible record range, total count, page controls, and page-size selection. Filtering resets or clamps the current page so it cannot point beyond the result set.
- CSV export reflects the current filters and selection scope indicated to the user. Import validates rows and reports accepted/rejected records before saving.

### Data and Persistence

- Retain static export hosting for the initial phases.
- Protected remote access and destructive lead actions depend on the separate Security Foundation. Until its rules are emulator-tested and production rollout is separately approved, **Delete all** must be shown only as Planned/disabled; local role checks are not authorization.
- Supported CRUD writes save to IndexedDB first and enqueue Firebase Firestore synchronization through the existing client-side sync layer.
- Surface pending, synced, and failed-sync states without blocking local lead work. Imports use the same local-first persistence path.
- External paid/API lead acquisition is Planned. Do not put credentials or privileged integration logic in the static client.
- Establish one canonical Lead type, repository/service contract, and route. Migrate existing lead records without changing identifiers or discarding history.
- Keep reversible compatibility paths until references, stored data, and staff workflows are verified. Do not delete old code merely because it appears old.

## Migration and Quality Constraints

Read-only reconnaissance found two distinct routes: `/dashboard/leads` currently renders an analytics dashboard, while `/dashboard/leads-management` renders an operational list. Two sidebar implementations route to different destinations. Lead shape and state logic are spread across more than one module. These are migration findings, not permission to delete either flow without checking its consumers.

The project currently uses `output: 'export'`, and `src/lib/db.ts` plus `src/lib/sync.ts` implement the IndexedDB-to-Firestore client sync path. The current `npm run typecheck` fails with broad existing TypeScript errors. `next.config.ts` sets `typescript.ignoreBuildErrors: true`, so build success alone is not a correctness gate. During implementation, touched workflows must typecheck; legacy errors should be tracked and the bypass removed as the codebase reaches a verified state.

The worktree already contains user changes in `.firebase/logs/vsce-debug.log`, `.idea/caches/deviceStreaming.xml`, `src/store/useSettingsDataStore.ts`, and `src/store/useSettingsStore.ts`. These are outside this phase and must not be reverted or included in unrelated commits.

## Not in Phase 1

- Student Details/profile drawer and its tabs, even though a reference screenshot has been supplied.
- Full Applications workflow redesign.
- Student self-service portal redesign.
- Paid or API-based lead acquisition.
- Finance, commissions, marketing, institution integrations, services, support, AI, and training module implementation. These remain planned areas in the navigation map.
- Any deletion of legacy modules before dependency, data, route, and staff-use verification.

The existing student portal is outside this staff-CRM redesign phase, but it is not to be removed as part of Phase 1 cleanup. Preserve it until a separate product decision and migration plan cover it.

## Acceptance Criteria

- Staff can open one canonical Leads page from the navigation.
- Leads are searchable, filterable, paginated, and presented in responsive information-rich cards.
- All and Organic source tabs work; In Organic is clearly marked Planned and cannot be mistaken for a working filter.
- Stage updates, create/import/export entry points, and contextual actions are visible and permission-appropriate.
- Right-click/long-press selection reveals the agreed single- and multi-selection workflows, with clear page-vs-filtered scope and guarded destructive actions.
- Delete all remains unavailable until the Security Foundation acceptance criteria pass and production rules rollout receives separate explicit approval.
- Local-first writes remain usable offline and synchronize through the existing background queue when online.
- Existing lead IDs and history survive migration; old links remain compatible until their destinations are redesigned.
- No planned sidebar item navigates to a broken or misleading page.
- The Leads slice has focused interaction tests, migration tests for existing lead records, and an offline queue verification. Typecheck for touched files passes; broader legacy errors are reported separately until resolved.

## Decisions Deferred to Later Phases

- Detailed Student Details layout and behavior.
- Full Finance & Commissions sidebar inventory.
- Exact lead-stage vocabulary and any custom stage configuration, to be validated against the next Firmli workflow references and existing stored values.
- Whether a separate compact-list mode adds enough value beyond responsive card density.
- Final cutover/removal dates for compatibility routes and legacy modules.
