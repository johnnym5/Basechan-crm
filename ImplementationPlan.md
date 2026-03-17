# Implementation Plan — BSIHub Student CRM

## Generated on: 2024-05-20
## schemaVersion: 1

## Summary
A high-performance, offline-first CRM for student lifecycle management. Built with Next.js, IndexedDB as the primary data node, and Firebase for cloud synchronization.

## Milestones

### 1. Core Architecture & Offline Layer
- Initialize Next.js project with Tailwind & Design Tokens.
- Implement IndexedDB adapter (using `idb`) with schema versioning.
- Setup Firebase sync background worker / service layer.

### 2. Persistent Layout & Navigation
- Build the HubSpot-inspired Sidebar (persistent).
- Implement Topbar with global search and user context.
- Setup modular Dashboard with overview metrics.

### 3. Student Management (Scalable)
- Implement virtualized table (TanStack Table) to handle 10k+ records.
- Create Student Detail page with modular tabbed interface (Overview, Timeline, Docs, Notes).
- Implement CRUD operations with Optimistic UI updates.

### 4. Admissions Pipeline (Kanban)
- Build Kanban board using `@dnd-kit` for drag-and-drop stage transitions.
- Sync stage changes instantly to IndexedDB and queue for Firebase.

### 5. Task & Activity Engine
- Implement Task management system linked to student records.
- Create activity logging (Call/Email/Meeting) with timeline visualization.

### 6. Analytics & Performance
- Build Reports module with conversion and enrollment charts.
- Optimize bundle size and implement module lazy loading.

## Tasks (Atomic)
- [ ] Initialize project and update Design Tokens in `globals.css`.
- [ ] Create `src/lib/db.ts` (IndexedDB adapter + migrations).
- [ ] Build `AppShell` with persistent Sidebar and Topbar.
- [ ] Implement `useSync` hook for Firebase <-> IndexedDB coordination.
- [ ] Build virtualized `StudentsTable` component.
- [ ] Implement modular `StudentProfile` tabs.
- [ ] Create `PipelineBoard` with drag-and-drop functionality.
- [ ] Setup `Settings` for pipeline stage customization.

## DB Schema (IndexedDB)
- **students**: { id, name, email, phone, program, status, updatedAt }
- **tasks**: { id, studentId, title, dueDate, assignedTo, status, updatedAt }
- **activities**: { id, studentId, type, content, timestamp, updatedAt }
- **users**: { id, name, role, email }

## Styling Mapping
- Map components to colors and spacing from `BrandGuidelines.md`.
- Use Inter font throughout.
- Sidebar background: #111827.

## Verification Plan
- **Offline Mode**: Disable network in DevTools -> Create Student -> Refresh -> Ensure data persists.
- **Sync Mode**: Enable network -> Ensure IndexedDB changes transmit to Firestore.
- **Stress Test**: Seed 10,000 students -> Verify table scroll performance.