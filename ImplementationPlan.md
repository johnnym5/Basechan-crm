
# Implementation Plan — BSIHub Student CRM (Production v2.0)

## The Antigravity Engine Philosophy
BSIhub v2.0 is a re-engineered, offline-first SIS/CRM built for horizontal scale.
- **Students** = SIS Core (Grade, Parent Link, Attendance)
- **Finance** = Ledger Core (Invoice, Multi-status, Ledger)
- **Services** = Data Layer abstraction (BaseService Protocol)

## Phase 1: Modular Foundation (COMPLETE)
- [x] Standardize folder structure.
- [x] Implement Zustand state nodes (Auth, UI).
- [x] Establish Service Layer (`src/services/firebase`).
- [x] Refactor Types for school-wide SIS data.

## Phase 2: Admissions & SIS (COMPLETE)
- [x] Refactor Pipeline component to use `admissionService`.
- [x] Align pipeline stages to Inquiry → Application → Review → Accepted → Enrolled.
- [x] Implement SIS Attendance Service and Ledger UI.
- [x] Implement Parent-Student linking metadata.

## Phase 3: Finance Ledger (COMPLETE)
- [x] Implement Invoice Ledger with Partial Payment tracking.
- [x] Create `FinanceService` for clinical settlement recording.
- [x] Implement Fee Structure definitions.
- [x] Abstract Paystack Integration hooks.

## Phase 4: Advanced Logistics & Analytics (COMPLETE)
- [x] Implement Payment Abstraction (`usePayments` hook).
- [x] Refine Intelligence module with deterministic yield telemetry.
- [x] Establish Fee Registry in Financial Hub.

## Phase 5: Communication & Broadcasting (COMPLETE)
- [x] Implement Admin Broadcast Creation terminal.
- [x] Refine Communication Hub with threading logic.
- [x] Implement Automated Broadcast triggers (e.g., Payment Due, Enrollment Welcome).

## Phase 6: Logistical Security & Smart Discovery (COMPLETE)
- [x] Harden Firestore Security Rules with RBAC (Role-Based Access Control).
- [x] Implement AI Course Matcher in Student Profile using Genkit.
- [x] Enforce mandatory clinical naming protocol for document vault assets.
- [x] Implement Source-Aware tracking for social media leads.

## Phase 7: Enterprise Governance & Hub Architecture (COMPLETE)
- [x] Implement Regional Hub (Branch) management terminal.
- [x] Expand Intelligence module with Hub-level recruitment analytics.
- [x] Implement Counselor Portfolio Oversight widgets.
- [x] Refine Enterprise Audit Log with category-level filtering.

## Data Pipeline
1. **Mutation**: User triggers action (e.g., Save Student).
2. **Local Commit**: Action saved to IndexedDB immediately.
3. **Sync Queue**: Operation ID added to sync queue.
4. **Cloud Commit**: Background `processSyncQueue` worker pushes to Firestore when online.
5. **Real-time Inflow**: Firestore listeners update local state for team collaboration.
