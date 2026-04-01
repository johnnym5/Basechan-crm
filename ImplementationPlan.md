# Implementation Plan — BSIHub Student CRM (Production v1.0)

## The CRM Engine Philosophy
BSIHub is a high-performance, offline-first Student CRM designed as a deterministic operational command center.
- **Students** = The Data (Dossier nodes)
- **Activities** = The History (The Interaction Stream)
- **Tasks** = The Execution (Operational Directives)
- **Pipeline** = The Flow (Admissions Funnel)

## Database Structure (Production Schema)

### Root Collections
- `users`: Personnel registry for agency staff and students.
- `students`: Primary recruitment dossiers.
- `tasks`: Operational directives and deadlines.
- `activities`: The Interaction Stream (The clinical backbone).
- `documents`: Student asset vault metadata.
- `settings`: Global agency and system configuration.

### Entity Schemas (Clinical Definition)

#### users
- `id`: Unique identifier
- `name`: Full legal name
- `email`: Authorized email
- `role`: [admin, counselor, staff, finance, student]
- `createdAt`: Timestamp

#### students
- `id`: Unique identifier
- `name`, `email`, `phone`: Identity nodes
- `program`, `intake`, `country`: Academic routing
- `status`, `stage`: Pipeline indices
- `tags`: Metadata arrays
- `assignedTo`: Personnel ID (Primary link)
- `createdAt`, `updatedAt`: Clinical timestamps

#### tasks
- `id`: Unique identifier
- `title`: Action description
- `studentId`: Linked dossier
- `assignedTo`: Staff ID
- `dueDate`: Timestamp
- `status`: [pending, completed]
- `priority`: [low, medium, high]
- `createdAt`: Timestamp

#### activities (The Backbone)
- `id`: Unique identifier
- `studentId`: Link to dossier
- `type`: [call, email, meeting, note, status_change, task_created, document_uploaded]
- `title`: Event headline
- `description`: Narrative content
- `createdBy`: Personnel ID
- `createdAt`: Timestamp (Strictly Sorted DESC)

#### documents
- `id`: Unique identifier
- `studentId`: Link to dossier
- `name`: File name
- `url`: Storage reference
- `category`: [id, certificate, application, financial]
- `uploadedBy`: Personnel ID
- `createdAt`: Timestamp

## Activity Timeline System (Core Engine Logic)
Every interaction = 1 activity record.

### Auto-Generated Activities (Deterministic)
- **Student Created** → Activity: "Dossier Initialized"
- **Status/Stage Change** → Activity: "Status Protocol Updated"
- **Task Created** → Activity: "New Operational Task"
- **Document Uploaded** → Activity: "Asset Ingested"

### Rule-Based Task Generation (Workflow Automation)
The system triggers operational directives based on pipeline transitions:
- **Status: Applied** → Task: "Audit Academic Documents"
- **Status: Accepted** → Task: "Verify Proof of Funds Coverage"
- **Status: Enrolled** → Task: "Initiate CAS Issuance Protocol"

### Manual Activities
Users can log:
- **Call**, **Email**, **Meeting**, **Note**

## Student Profile UI Structure
The profile terminal follows a "History-First" approach:
1. **Timeline (Default)**: Full interaction stream.
2. **Overview**: Clinical metadata summary.
3. **Documents**: The asset vault.
4. **Notes**: Internal counselor observations.
5. **Tasks**: Active operational directives.

## Offline-First Model
- **Primary Storage**: IndexedDB (Local Registry).
- **Sync Layer**: Firebase Firestore (Authorized Cloud Registry).
- **Conflict Strategy**: lastWriteWins = true.
