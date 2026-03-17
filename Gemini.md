# BSIHub – Student CRM System

## Core Objective
A modern, offline-first Student CRM that manages student lifecycle from lead → enrollment → retention.

**Critical Requirement**
- The system MUST function offline-first using IndexedDB and sync with Firebase when online.
- UI/UX must match the clarity and simplicity of HubSpot CRM.

---

## Core Modules

### 1. Dashboard
- Overview metrics:
  - Total Students
  - Active Leads
  - Conversion Rate
  - Tasks Due Today
- Activity feed (recent actions)

---

### 2. Student Management
- Create, edit, delete student records
- Fields:
  - Full Name
  - Email
  - Phone
  - Program
  - Status (Lead, Applied, Enrolled, Graduated)
- Search + filter system
- Student profile page with tabs:
  - Overview
  - Activity Timeline
  - Documents
  - Notes

---

### 3. Pipeline (Admissions Funnel)
- Kanban board:
  - Lead
  - Contacted
  - Applied
  - Accepted
  - Enrolled
- Drag-and-drop transitions
- Each card represents a student

---

### 4. Task & Activity System
- Create tasks linked to students
- Task fields:
  - Title
  - Due Date
  - Assigned Staff
  - Status
- Activity logging:
  - Calls
  - Emails
  - Meetings

---

### 5. Communication Tracking
- Log interactions manually
- Future-ready for email/SMS integration

---

### 6. Reports & Analytics
- Conversion rates
- Enrollment trends
- Staff performance

---

### 7. User & Role Management
- Roles:
  - Admin
  - Staff
- Permissions:
  - View / Edit / Delete control

---

## Data Architecture

### Entities:
- Students
- Tasks
- Activities
- Users

### Storage:
- IndexedDB (primary)
- Firebase Firestore (sync layer)

---

## System Behavior

- Optimistic UI updates
- Auto-save forms
- Real-time sync when online
- Conflict resolution strategy (last-write-wins)

---

## Navigation Structure

Sidebar Navigation:
- Dashboard
- Students
- Pipeline
- Tasks
- Reports
- Settings

---

## Performance Requirements

- Fast initial load (<2s)
- Lazy load modules
- Virtualized tables for large datasets (10k+ records)