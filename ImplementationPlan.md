# Implementation Plan — BSIHub Student CRM

## Summary
BSIHub is a high-performance, offline-first Student CRM designed as a deterministic operational command center. It manages the recruitment lifecycle through explicit rule-based logic, prioritizing local persistence via IndexedDB and secure synchronization with Firestore.

## Core Constraint
- **No AI Logic**: All system behaviors are deterministic and rule-based.
- **Explicit Automation**: Workflow triggers are defined by status-based conditions.
- **Production Backbone**: Every action generates an immutable timeline record.

## Database Structure (Production Schema)
- **users**: Agency personnel registry (id, name, email, role, createdAt).
- **students**: Primary recruitment dossiers (id, name, email, phone, program, intake, country, status, stage, tags, assignedTo, createdAt, updatedAt).
- **tasks**: Operational deadlines (id, title, studentId, assignedTo, dueDate, status, priority, createdAt).
- **activities**: The Timeline Engine (id, studentId, type [call, email, meeting, note, status_change, task_created, document_uploaded], title, description, createdBy, createdAt).
- **documents**: Student asset vault (id, studentId, name, url, category, uploadedBy, createdAt).
- **settings**: Global agency config (pipelineStages, customFields).

## Activity Timeline System (Core CRM Engine)
This is the backbone of the CRM. Every action = 1 activity record.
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
- **Ordering**: Sorted by `createdAt` DESC for real-time visibility.

## Milestones

### 1. Architecture & Persistence Node (CRM Engine)
- **Local Registry**: IndexedDB adapter for primary storage of all production collections.
- **Sync Protocol**: Bi-directional synchronization with Firestore using last-write-wins strategy.
- **Timeline Engine**: Automated activity generation for every dossier modification.

### 2. Operational Shell (HubSpot Design)
- **Fluid Layout**: Hover-expand Sidebar (Dark) and Topbar (Light) with 8px grid system.
- **Mobile Resilience**: Fully responsive architecture with autonomous navigation.

### 3. Registry & Dossier Management
- **Timeline-First Profile**: Student profile defaulting to the Activity Timeline for 360-degree visibility.
- **Dossier Hierarchy**: Overview → Timeline → Documents → Notes → Tasks.

### 4. Rule-Based Pipeline Engine
- **Kanban Terminal**: Manual transitions across recruitment stages.
- **Workflow Automation**: IF student stage changes, THEN generate corresponding operational activity and task.

### 5. Financial & Immigration Command
- **Deficit Indexing**: Real-time calculation of Proof of Funds (POF) gaps.
- **Visa Milestones**: Track CAS issuance, IHS payments, and biometrics dates.

## Verification Plan
- **Deterministic Test**: Trigger status changes and verify corresponding activity generation in the timeline.
- **Offline Stress Test**: Perform CRUD in Airplane Mode and verify IndexedDB persistence and background sync.
- **RBAC Audit**: Verify that roles are strictly barred from restricted nodes.
