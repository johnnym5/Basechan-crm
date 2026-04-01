# Implementation Plan — BSIHub Student CRM

## Summary
BSIHub is a high-performance, offline-first Student CRM designed as a deterministic operational command center. It manages the recruitment lifecycle through explicit rule-based logic, prioritizing local persistence via IndexedDB and secure synchronization with Firestore.

## Core Constraint
- **No AI Logic**: All system behaviors are 100% deterministic and rule-based.
- **Production Backbone**: Every action generates an immutable timeline record.
- **Offline-First**: IndexedDB is the primary source of truth; Firestore acts as the sync layer.

## Database Structure (Production Schema)

### users
Personnel registry for agency staff and students.
- `uid`: Unique identifier
- `name`: Full legal name
- `email`: Authorized email
- `role`: [superadmin, admin, counselor, finance, student]
- `isActive`: Boolean status
- `createdAt`: ISO Timestamp

### students
Primary recruitment dossiers.
- `name`, `email`, `phone`: Identity nodes
- `program`, `intake`, `country`: Academic routing
- `status`, `stage`: Pipeline indices
- `tags`: Metadata arrays
- `assignedTo`: Personnel ID (Primary link)
- `createdAt`, `updatedAt`: Clinical timestamps

### tasks
Operational directives and deadlines.
- `title`: Action description
- `studentId`: Linked dossier
- `assignedTo`: Staff ID
- `dueDate`: ISO Timestamp
- `status`: [pending, completed]
- `priority`: [low, medium, high]
- `createdAt`: ISO Timestamp

### activities
The Timeline Engine (The Backbone).
- `studentId`: Link to dossier
- `type`: [call, email, meeting, note, status_change, task_created, document_uploaded]
- `title`: Event headline
- `description`: Narrative content
- `createdBy`: Personnel ID
- `createdAt`: ISO Timestamp (Sorted DESC)

### documents
Student asset vault metadata.
- `studentId`: Link to dossier
- `name`, `url`, `category`: Asset metadata
- `uploadedBy`: Personnel ID
- `createdAt`: ISO Timestamp

### settings
Global agency configuration.
- `pipelineStages`: Array of authorized stages
- `customFields`: Schema for dossier extensions

## Activity Timeline System (Core CRM Engine)
This is the central nervous system of BSIHub. Every interaction = 1 activity record.

- **Auto-Generated Activities**:
  - Student created → Activity: "Dossier Initialized"
  - Status/Stage change → Activity: "Status Protocol Updated"
  - Task created → Activity: "New Operational Task"
  - Document uploaded → Activity: "Asset Ingested"
- **Manual Activities**:
  - Call Logged, Email Transmitted, Meeting Logged, Note Documented.
- **Ordering**: Strictly sorted by `createdAt` DESC for real-time visibility.

## Milestones

### 1. Registry & Dossier Command
- **Timeline-First Profile**: Profiles default to the Interaction Stream for 360-degree visibility.
- **Hierarchy**: Timeline (Default) → Overview → Documents → Notes → Tasks.

### 2. Synchronization & Persistence
- **Local Registry**: IndexedDB adapter for primary storage.
- **Conflict Strategy**: lastWriteWins = true.
- **Sync Rules**: Online (Immediate) | Offline (Queue) | Reconnect (Batch Sync).

### 3. Operational Command Hubs
- **Pipeline Kanban**: Manual transitions across recruitment stages.
- **Visa Command**: Milestone tracking for CAS, IHS, and Biometrics.
- **Financial Hub**: Deficit Indexing and Agency Voucher management.

### 4. Agency Control & Governance
- **Personnel Command**: Role reassignment and manual passphrase overrides.
- **Clinical Audit Log**: Transparent trail of all system modifications.
- **Global Settings**: Administrative control over pipeline and field schemas.

## Verification
- **Deterministic Test**: Trigger status changes and verify corresponding activity generation.
- **Offline Stress Test**: Perform CRUD in Airplane Mode and verify IndexedDB persistence.
- **Audit Test**: Verify that every administrative action is captured in the System Logs.
