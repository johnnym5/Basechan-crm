
# basechan crm – Student CRM System

## Core Objective
A modern, offline-first Student CRM that manages student lifecycle from lead → enrollment → retention.

**Critical Requirement**
- The system MUST function offline-first using IndexedDB and sync with Firebase when online.
- UI/UX must match the clarity and simplicity of HubSpot CRM.

---

## AI & INTELLIGENCE CAPABILITIES

- **Smart Course Discovery**: Rule-based and AI-assisted scanning of the institutional database to match student profiles with educational paths.
- **Automated Workflow**: Milestone triggers (Status Change → Task Creation) provide deterministic operational guidance.
- **Smart Analytics**: Real-time telemetry for recruitment velocity and enrollment trends.

---

## Core Modules

### 1. Dashboard (Telemetry Node)
- Overview metrics via standard aggregations:
  - Total Students (Count)
  - Active Leads (Status filter)
  - Conversion Rate (Calculation: Enrolled / Total)
  - Tasks Due Today (Date query)
- Activity feed (manual interaction log)
- Agency Broadcast Node (deterministic notice board)

---

### 2. Student Management
- Create, edit, delete student records
- Fields:
  - Full Name, Email, Phone
  - University, Program, Course, Intake
  - Status (Lead, Applied, Enrolled, Graduated)
- Student profile page with tabs:
  - Overview, Activity Timeline, Documents, Notes, Messages

---

### 3. Pipeline (Admissions Funnel)
- Kanban board with manual and status-triggered transitions:
  - Lead, Contacted, Applied, Accepted, Enrolled
- Drag-and-drop state persistence
- Each card represents a student profile

---

### 4. Task & Activity System
- Rule-based task generation:
  - Trigger: Status Change → Action: Create Task (e.g., Applied → "Audit Docs")
- Activity logging:
  - Calls, Emails, Meetings, Notes

---

### 5. Communication Tracking
- Manual log interactions
- Secure staff-to-staff and staff-to-student messaging nodes.

---

### 6. Reports & Analytics (Data Aggregation)
- Conversion rates (Total vs Enrolled)
- Enrollment trends (Volume over time)
- Staff performance (Counselor dossier counts)

---

### 7. User & Role Management (RBAC)
- Custom Identity Registry (Username/Passphrase)
- Roles: SuperAdmin, Admin, Counselor, Finance, Student
- Permissions: Gated access to Settings and Financial nodes.

---

## Data Architecture

### Entities:
- Students, Tasks, Activities, Invoices, Notices, Users, Branches, SystemLogs

### Storage:
- IndexedDB (primary local store)
- Firebase Firestore (authorized sync layer)

---

## System Behavior
- Optimistic UI updates
- Auto-save forms
- Real-time sync when online
- Conflict resolution: Last-write-wins

---

## Navigation Structure
Sidebar Navigation:
- Dashboard, Student Hub, Institutions, Pipeline, Task Center, Financial Hub, Visa Command, Intelligence, Settings

---

## Performance Requirements
- Fast initial load (<2s)
- Lazy load modules
- Virtualized tables for large datasets (10k+ records)
