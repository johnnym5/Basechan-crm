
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

## Phase 3: Finance Ledger (ACTIVE)
- [x] Implement Invoice Ledger with Partial Payment tracking.
- [x] Create `FinanceService` for clinical settlement recording.
- [ ] Implement Fee Structure definitions.
- [ ] Abstract Paystack Integration hooks.

## Data Pipeline
1. **Mutation**: User triggers action (e.g., Save Student).
2. **Local Commit**: Action saved to IndexedDB immediately.
3. **Sync Queue**: Operation ID added to sync queue.
4. **Cloud Commit**: Background `processSyncQueue` worker pushes to Firestore when online.
5. **Real-time Inflow**: Firestore listeners update local state for team collaboration.
