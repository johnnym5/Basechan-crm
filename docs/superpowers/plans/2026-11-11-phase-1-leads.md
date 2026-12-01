# Phase 1 Leads Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the first Firmli-familiar Basechan staff workflow: a responsive, searchable, local-first Leads page with phased navigation and safe compatibility for existing routes/data.

**Architecture:** Keep static export and the IndexedDB-to-Firestore queue. Establish one canonical lead query/service contract, then build the card-first responsive page and role-aware grouped sidebar around it. Keep analytics/profile/import paths compatible; Delete all remains disabled and Planned until the Security Foundation production gate is explicitly approved.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind, existing Shadcn/Radix components, Zustand, IndexedDB (`idb`), Firebase client SDK, Vitest and React Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-11-student-crm-phase-1-leads-design.md`

## Global Constraints

- Preserve static export hosting and IndexedDB-first supported CRUD.
- Paid/API lead sources remain Planned; do not add credentials or privileged integration logic to the static client.
- Preserve lead identifiers and unknown legacy fields; do not delete old code or data without dependency and migration verification.
- Preserve the student portal and existing Student Details deep links; this phase does not redesign them.
- Full known sidebar map stays visible; unavailable items are visibly Planned and non-interactive.
- **Delete all is disabled and Planned throughout this plan.** Do not infer authorization from UI role checks. It may be enabled only after the security rules suite passes and the user separately approves production rules rollout.
- Existing user changes in `.firebase/logs/vsce-debug.log`, `.idea/caches/deviceStreaming.xml`, `src/store/useSettingsDataStore.ts`, and `src/store/useSettingsStore.ts` are unrelated and must not be reverted or included.
- Touched workflows must typecheck; report pre-existing repository-wide errors independently.

## Review Focus

- **Legacy lead with missing optional/source fields:** retain ID and unknown fields; classify as All only. Test normalization and source counts.
- **Composed filters and pagination after mutations:** counts and current page remain valid. Test source/stage/hot/business combinations and empty results.
- **Right-click/keyboard menu/long press:** opening Select must not open profile or toggle accidentally. Test each input path.
- **Import preview and rejected rows:** preview is non-mutating, accepted rows persist locally only after confirmation. Test no writes before commit and rejection reasons.
- **Offline writes and sync rejection:** UI distinguishes pending/failed from synced. Test local-first save and failed queue.

---

## File Structure

- `src/lib/leads/types.ts`: canonical lead, filter, pagination, and import contracts.
- `src/lib/leads/lead-query.ts`: pure search/filter/source/count/pagination logic.
- `src/lib/leads/lead-service.ts`: IndexedDB-first reads/writes/import/batch operations through existing `dbOps`.
- `src/components/leads/`: toolbar, responsive lead cards, contextual selection, action bars, import flow, and planned Delete All state.
- `src/components/layout/navigation-config.ts`: grouped route/permission/planned-state model.
- `src/components/layout/NavigationDrawer.tsx` and `Sidebar.tsx`: render the shared map, retain compatibility until consumers migrate.
- `src/app/dashboard/leads/page.tsx`: canonical operational Leads page.
- `src/app/dashboard/reports/leads/page.tsx`: preserved former analytics page.
- `src/app/dashboard/leads-management/page.tsx`: compatibility route; preserve profile/import deep links.
- Focused tests adjacent to query/service/components/routes.

## Task 1: Establish Lead Query Contracts and Test Harness

**Files:**
- Create: `vitest.config.ts`, `src/test/setup.ts`
- Create: `src/lib/leads/types.ts`, `src/lib/leads/lead-query.ts`, `src/lib/leads/lead-query.test.ts`
- Modify: `package.json`, `package-lock.json`

**Interfaces:**
- `LeadRecord`: stable `id`, typed known fields, optional attributes, and `[key: string]: unknown` to preserve legacy fields.
- `LeadFilters`: `query`, `sourceCategory: "all" | "organic" | "in_organic"`, `stage`, `flaggedOnly`, `businessType: "all" | "B2B" | "B2C"`.
- `filterLeads(leads, filters)`, `countLeadsBySource(leads)`, `paginateLeads(items, page, pageSize)`.

- [ ] **Step 1: Write failing query tests**

Test `filtersLeadsBySourceAndCombinedCriteria`, `keepsUnclassifiedLeadsOnlyInAll`, `countsOnlyExplicitSourceCategories`, and `clampsPaginationAfterResultCountShrinks`.

- [ ] **Step 2: Add minimal test harness**

Add Vitest, React plugin, jsdom, fake-indexeddb, Testing Library dependencies, alias config, and `npm test` script.

- [ ] **Step 3: Run query tests and confirm failure**

Run: `npm test -- src/lib/leads/lead-query.test.ts`.

Expected: failures because query functions are not implemented.

- [ ] **Step 4: Implement pure contracts/helpers and pass tests**

Normalize search case-insensitively across supported identity/CRM fields; do not infer organic vs paid for unclassified legacy records.

## Task 2: Add Local-First Lead Service and Compatibility Adapters

**Files:**
- Create: `src/lib/leads/lead-service.ts`, `src/lib/leads/lead-service.test.ts`
- Modify: `src/app/dashboard/leads-management/leadService.ts`, `useLeadStore.ts`, `columns.tsx` and any verified callers.

**Interfaces:**
- Service exports `getLeads`, `getLeadById`, `createLead`, `updateLead`, `deleteLead`, `batchUpdateLeads`, and `deleteSelectedLeads`.
- All writes use existing `dbOps`, preserve IDs/unknown fields, persist IndexedDB before sync queue behavior, and report pending/failed status.
- No `deleteAllLeads` mutation exists in this phase.

- [ ] **Step 1: Add failing service tests**

Test `normalizesLegacyLeadWithoutDroppingUnknownFields`, `createLeadPersistsLocallyBeforeQueueingSync`, `updateLeadRejectsUnknownId`, `batchUpdateWritesOnlyRequestedLeads`, `deleteSelectedLeadsReportsCount`, and `offlineSaveRemainsPending`.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test -- src/lib/leads/lead-service.test.ts`.

- [ ] **Step 3: Implement canonical service and thin adapters**

Use existing `dbOps.getAll/getById/save/delete`; do not create a parallel persistence mechanism. Normalize without replacing IDs or dropping unrecognized properties.

- [ ] **Step 4: Route existing create/edit/delete/import mutations through service**

Maintain compatibility exports for existing consumers. Do not migrate UI routes until the service tests pass.

- [ ] **Step 5: Run service and existing lead regressions**

Expected: local write succeeds before remote sync; unknown IDs fail without mutation; queue errors remain visible.

## Task 3: Build the Shared Phased Navigation Model

**Files:**
- Create: `src/components/layout/navigation-config.ts`, tests.
- Modify: `src/components/layout/NavigationDrawer.tsx`, `Sidebar.tsx`, and shared dashboard shell callers.

**Interfaces:**
- Config exposes grouped items with `label`, `href?`, `icon`, `permission?`, `planned`, and optional badge/favorite metadata.
- Renderers use one active-route resolver that accounts for `/dashboard/students?view=leads` and nested routes.

- [ ] **Step 1: Write navigation tests**

Test `rendersAllKnownGroups`, `plannedItemsAreNonInteractive`, `activeRouteMatchesNestedPath`, `searchFiltersGroupsAndItems`, and `roleVisibilityDoesNotExposeUnauthorizedLinks`.

- [ ] **Step 2: Implement config and route resolver**

Use the exact groups and destinations from the Phase 1 spec; any unsupported or paid/API-dependent item has no navigable href and Planned state.

- [ ] **Step 3: Render shared navigation model in existing shells**

Keep responsive sizing based on available space. Avoid deleting either shell until references are migrated and rendered equivalently.

- [ ] **Step 4: Verify route, search, permission, and mobile behavior**

Run focused tests and inspect desktop/mobile app view.

## Task 4: Implement Canonical Leads Page, Cards, Filters, and Pagination

**Files:**
- Create: `src/components/leads/LeadsPageContent.tsx`, `LeadToolbar.tsx`, `LeadCard.tsx`, `LeadCardList.tsx`, component tests.
- Modify: `src/app/dashboard/leads/page.tsx`.

**Interfaces:**
- Page composes canonical query/service, toolbar state, card list, pagination, create/edit/detail entry points.
- Toolbar offers supported B2B/B2C view, search, stage/hot filters, All/Organic/In Organic source tabs, import, export, and create actions.
- In Organic is visible but disabled/Planned; no paid-source behavior is simulated.

- [ ] **Step 1: Write failing page and card tests**

Cover `rendersLeadCardAtWideAndCompactWidths`, `filtersAndCountsUpdateTogether`, `stageChangePersistsLocally`, `inOrganicIsDisabledPlanned`, and `paginationRangeTracksFilters`.

- [ ] **Step 2: Implement toolbar and card composition**

Match supplied Firmli reference hierarchy: title, compact toolbar, source tabs, information-rich cards with contact/academic/preferences/tags/attribution and status. Adapt density through responsive layout and explicit disclosure, never font shrinking.

- [ ] **Step 3: Connect filtering, stage update, and pagination**

Filtering resets/clamps page. Stage update uses service and announces pending/failed state.

- [ ] **Step 4: Run page tests and verify responsive layout**

Expected: all supported controls compose, secondary fields remain accessible, and no horizontal page overflow at small viewport.

## Task 5: Add Selection, Bulk Actions, and Gated Delete All

**Files:**
- Create: `src/components/leads/LeadSelectionMenu.tsx`, `LeadActionBar.tsx`, `BatchEditLeadsDialog.tsx`, `DeleteAllLeadsPlanned.tsx`, selection tests.
- Modify: `LeadCard.tsx`, `LeadCardList.tsx`, `LeadsPageContent.tsx`.

**Interfaces:**
- Selection is `Record<string, true>` keyed by lead ID and owned by page content.
- One selected lead actions: Edit, Delete, Compare. Multiple selected actions: Select all on page, Select all matching, Batch edit, Batch delete, Delete all (disabled Planned).
- Existing selection/delete APIs only support explicitly selected IDs; no whole-dataset delete API is implemented.

- [ ] **Step 1: Write failing interaction and guard tests**

Cover `rightClickOpensSelectMenuWithoutOpeningProfile`, `keyboardContextMenuCanSelect`, `longPressSelectsOnTouch`, `singleSelectionShowsEditDeleteCompare`, `multiSelectionShowsBatchActions`, `selectAllPageDiffersFromAllFiltered`, `deleteAllRendersPlannedDisabled`, and `noDeleteAllMutationIsCalled`.

- [ ] **Step 2: Implement context selection and responsive action bar**

Use Radix context menu for right-click/keyboard; implement cancellable touch long-press. Clicking cards during selection mode toggles selection and does not open details.

- [ ] **Step 3: Implement batch edit and selected-only deletion**

Batch edit supports stage and assigned staff where existing contracts permit; batch delete requires a confirmation dialog naming selected count and uses only selected IDs.

- [ ] **Step 4: Render Delete all as Planned and disabled**

No handler, confirmation, repository method, or deletion call is attached. Add test that fails if any code path attempts all-record deletion.

- [ ] **Step 5: Run selection tests**

Expected: selection scopes are explicit, selected-only delete is confirmed, Delete all cannot execute.

## Task 6: Integrate Import, CSV Export, and Compatibility Routes

**Files:**
- Create: focused `lead-import` preview/commit helpers and tests.
- Modify: existing import page, `src/app/dashboard/leads/page.tsx`, `src/app/dashboard/leads-management/page.tsx`, analytics route, sidebar callers.
- Preserve: `/dashboard/leads-management/profile` and existing student portal paths.

**Interfaces:**
- `previewLeadImport(rows, mapping)` returns accepted rows and row-numbered rejections without persistence.
- `commitLeadImport(preview)` saves accepted rows through Task 2 service only after explicit confirmation.
- CSV export uses active filters and selection scope and never exports hidden, unauthorized fields.

- [ ] **Step 1: Add import/export and route regression tests**

Test `previewLeadImportDoesNotWrite`, `commitImportPersistsAcceptedRowsOnly`, `csvReflectsActiveFilterScope`, `analyticsRoutePreservesOldContent`, and `legacyLeadRouteKeepsProfileDeepLink`.

- [ ] **Step 2: Implement import preview/commit and filtered export**

Reuse the current field-mapping wizard where possible; preserve rejected row reasons and never write on preview.

- [ ] **Step 3: Migrate analytics and operational route safely**

Move old analytics content to `/dashboard/reports/leads`, make `/dashboard/leads` operational, and keep `/dashboard/leads-management` compatibility only after verifying callers. Preserve profile/import deep-links as specified.

- [ ] **Step 4: Run route/import/export regressions**

Expected: existing deep links work and no record is lost or re-IDed.

## Task 7: End-to-End Verification and Migration Gate

**Files:**
- Modify only touched implementation/tests/docs.

- [ ] **Step 1: Run focused lead suite and existing regression tests**

Run the full relevant Vitest suite. Expected: query, service, nav, selection, import/export, and route tests pass.

- [ ] **Step 2: Run `npm run typecheck` and `npm run build`**

Record pre-existing broad TS failures; introduce none in touched workflows. Confirm static export succeeds.

- [ ] **Step 3: Manually verify desktop/mobile flows and offline state**

Inspect wide, intermediate, and mobile widths; test filtering, context selection, batch edit/delete, import preview, CSV, and offline/failed sync.

- [ ] **Step 4: Confirm Delete all is still gated**

Verify button is disabled Planned and has no code path. Do not enable it from Security Foundation completion alone; require separate explicit approval for production rules rollout.

- [ ] **Step 5: Report compatibility and residual legacy issues**

List preserved old modules/routes and migration risks; do not remove code solely because it is old.
