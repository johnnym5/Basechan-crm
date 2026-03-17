# Implementation Plan — BSIHub Student CRM

## Generated on: 2024-05-20
## schemaVersion: 2

## Summary
BSIHub is a high-performance, offline-first Student CRM designed as an operational command center. It manages the entire student recruitment lifecycle from Lead to Enrollment, prioritizing local persistence via IndexedDB and synchronization with Firebase.

## Milestones

### 1. Core Architecture & Offline-First Layer
- **Local Persistence**: Implement IndexedDB adapter using `idb` for primary storage of all entities.
- **Data Sync**: Setup Firebase Firestore synchronization service with last-write-wins conflict resolution.
- **Type Safety**: Define modular TypeScript interfaces for Students, Tasks, Activities, and Documents.

### 2. Persistent Shell & Navigation
- **HubSpot Layout**: Build fixed Sidebar (Dark) and Topbar (Light) with 8px grid system.
- **Global Command**: Implement Topbar with global search and "Quick Add Student" triggers.
- **Navigation Node**: Dashboard, Students, Pipeline, Tasks, Reports, Settings.

### 3. Student Hub (The Primary Object)
- **High-Density Registry**: Implement virtualized table (TanStack Table) for 1000+ records.
- **Modular Dossier (Profile)**: Create the profile page with Radix Tabs:
  - **Overview**: Basic metadata & tags.
  - **Activity Timeline**: Chronological log of interactions.
  - **Documents**: Categorized file vault (ID, Certificates, Application).
  - **Notes**: Internal observations.
  - **Tasks**: Linked student deadlines.

### 4. Admissions Pipeline (The Core Engine)
- **Kanban Board**: Implement `@dnd-kit` for stages: Lead → Contacted → Applied → Reviewing → Accepted → Enrolled.
- **Optimistic Transitions**: Stage updates persist instantly to IndexedDB before background sync.
- **Card Telemetry**: High-fidelity student cards with program/status metadata.

### 5. Execution & Interaction Layer
- **Task Center**: CRUD for tasks with assignee, due date, and direct link to student dossiers.
- **Activity Logging**: Manual logging for Calls, Emails, and Meetings.
- **Timeline Engine**: Automatic visualization of all logs on the student profile.

### 6. Intelligence & Governance
- **Reports Dashboard**: Conversion rates, pipeline distribution, and total volume using Recharts.
- **Document Management**: File upload and categorization per student dossier.
- **Settings Hub**: Customize pipeline stages, manage custom fields, and staff roles (Admin/Staff).

## Technical Constraints & Scalability
- **Performance**: Use virtualized lists for tables and memoized selectors for queries.
- **Offline Resilience**: All write operations must proceed without awaiting network response.
- **Architecture**: Modular folder structure (`modules/`, `hooks/`, `lib/`) for loose coupling.

## Verification Plan
- **Offline Stress Test**: Seed 1000 students -> Toggle Airplane Mode -> Perform CRUD -> Verify local persistence.
- **Sync Integrity**: Verify IndexedDB mutations propagate correctly to Firestore upon reconnection.
- **UI Fidelity**: Cross-reference against `BrandGuidelines.md` for consistent 8px spacing and palette.
