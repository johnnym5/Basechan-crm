# Implementation Plan — BSIHub Student CRM

## Summary
BSIHub is a high-performance, offline-first Student CRM designed as a deterministic operational command center. It manages the recruitment lifecycle through explicit rule-based logic, prioritizing local persistence via IndexedDB and secure synchronization with Firestore.

## Core Constraint
- **No AI Logic**: All system behaviors are deterministic and rule-based.
- **Explicit Automation**: Workflow triggers are defined by status-based conditions (e.g., IF [Status] THEN [Task]).
- **Standard Telemetry**: Analytics are generated via data aggregation and standard queries only.

## Database Structure (Production Structure)
- **users**: Agency personnel registry (id, name, email, role, createdAt).
- **students**: Primary recruitment dossiers (id, name, email, phone, program, intake, country, status, stage, tags, assignedTo, createdAt, updatedAt).
- **tasks**: Operational deadlines (id, title, studentId, assignedTo, dueDate, status, priority, createdAt).
- **activities**: The Timeline Engine. Records every action (id, studentId, type [call, email, meeting, note, status_change, task_created, document_uploaded], title, description, createdBy, createdAt).
- **documents**: Student asset vault (id, studentId, name, url, category, uploadedBy, createdAt).
- **settings**: Global agency config (pipelineStages, customFields).

## Activity Timeline Logic (Core Engine)
- Every action = 1 activity record.
- **Auto-Generated Activities**:
  - Student created → Activity: "Dossier Initialized"
  - Status/Stage change → Activity: "Status Protocol Updated"
  - Task created → Activity: "New Operational Task"
  - Document uploaded → Activity: "Asset Ingested"
- **Manual Activities**:
  - Call Logged
  - Email Transmitted
  - Meeting Logged
  - Note Documented

## Milestones

### 1. Architecture & Persistence Node (CRM Engine)
- **Local Registry**: IndexedDB adapter for primary storage of all production collections.
- **Sync Protocol**: Bi-directional synchronization with Firestore using last-write-wins strategy.
- **Timeline Engine**: Automated activity generation for every dossier modification.

### 2. Operational Shell (HubSpot Design)
- **Fluid Layout**: Hover-expand Sidebar (Dark) and Topbar (Light) with 8px grid system.
- **Mobile Resilience**: Fully responsive architecture with autonomous navigation for mobile personnel.

### 3. Registry & Dossier Management
- **Timeline-First Profile**: Student profile defaulting to the Activity Timeline for 360-degree visibility.
- **Multi-Application Tracking**: Track simultaneous university paths within a single student dossier.
- **Institutional Directory**: Manual database of partner schools and programme requirements.

### 4. Rule-Based Pipeline Engine
- **Kanban Terminal**: Manual transitions across recruitment stages (Lead → Contacted → Applied → Reviewing → Accepted → Enrolled).
- **Workflow Automation**: IF student stage changes, THEN generate corresponding operational activity and task.

### 5. Financial & Immigration Command
- **Deficit Indexing**: Real-time calculation of Proof of Funds (POF) gaps.
- **Voucher Terminal**: Generate and track Agency Invoices (Service Fees, Tuition).
- **Visa Milestones**: Track CAS issuance, IHS payments, and biometrics dates.

### 6. Analytics & Governance
- **Aggregated Telemetry**: Conversion ratios and counselor yield charts using Recharts.
- **Agency Control**: Branch governance, personnel registry management, and clinical audit log.
- **XLSX Manifest**: Professional Excel export node for offline auditing.

## Verification Plan
- **Deterministic Test**: Trigger status changes and verify corresponding activity generation in the timeline.
- **Offline Stress Test**: Perform CRUD in Airplane Mode and verify IndexedDB persistence and background sync.
- **RBAC Audit**: Verify that Student and Counselor roles are strictly barred from restricted nodes.
