
# Implementation Plan — BSIHub Student CRM (Production v1.0)

## The CRM Engine Philosophy
BSIHub is a high-performance, offline-first Student CRM designed as a deterministic operational command center.
- **Students** = The Data (Dossier nodes)
- **Activities** = The History (The clinical backbone)
- **Tasks** = The Execution (Operational Directives)
- **Pipeline** = The Flow (Admissions Funnel)
- **Communications** = The Transmission (Unified Chat Protocol)
- **Finances** = The Telemetry (Revenue & Deficit Indexing)

## Database Structure (Production Schema)

### Root Collections
- `users`: Personnel registry for agency staff and students.
- `students`: Primary recruitment dossiers.
- `tasks`: Operational directives and deadlines.
- `activities`: The Interaction Stream (The clinical backbone).
- `documents`: Student asset vault metadata.
- `settings`: Global agency and system configuration.
- `schools`: Authorized partner university registry.
- `invoices`: Financial transmission vouchers.
- `notices`: Global agency broadcast transmissions.
- `messages`: Encrypted staff and student communication logs.

### Entity Schemas (Clinical Definition)

#### students
- `id`: Unique identifier
- `name`, `email`, `phone`: Identity nodes
- `program`, `intake`, `country`: Academic routing
- `status`, `stage`: Pipeline indices
- `assignedTo`: Personnel ID (Primary link)
- `pofRequired`, `pofCurrent`: Financial compliance indices
- `casStatus`, `visaDecision`: Immigration milestones
- `createdAt`, `updatedAt`: Clinical timestamps

#### activities (The Backbone)
- `id`: Unique identifier
- `studentId`: Link to dossier
- `type`: [call, email, meeting, note, status_change, task_created, document_uploaded]
- `title`: Event headline
- `description`: Narrative content
- `createdBy`: Personnel ID
- `createdAt`: Timestamp (Strictly Sorted DESC)

#### tasks
- `id`: Unique identifier
- `title`: Action description
- `studentId`: Linked dossier
- `assignedTo`: Staff ID
- `dueDate`: Timestamp
- `status`: [pending, completed]
- `priority`: [low, medium, high]

#### messages (The Transmission Node)
- `id`: Unique identifier
- `text`: Message payload
- `senderId`, `senderName`: Identity indices
- `type`: [student-staff, staff-internal]
- `studentId`: Link to dossier (for student-staff chat)
- `timestamp`: Creation index

## UI Structure (High-Density Hierarchy)

### Student Profile (Staff View)
The profile terminal follows a "History-First" approach (Ordered L-to-R):
1. **Timeline (Default)**: Full interaction stream.
2. **Overview**: Clinical metadata & deficit indexing summary.
3. **Documents**: The asset vault.
4. **Notes**: Internal counselor observations.
5. **Tasks**: Active operational directives.
6. **Chat**: Secure student communication terminal.

### Student Hub (User Portal)
Transparency-First interface:
1. **Timeline**: Personal recruitment roadmap.
2. **Documents**: Uploaded asset tracking.
3. **Payments**: Invoice ledger & financial obligations.
4. **Chat**: Secure counselor transmission node.

## Offline-First Model
- **Primary Storage**: IndexedDB (Local Registry).
- **Sync Layer**: Firebase Firestore (Authorized Cloud Registry).
- **Conflict Strategy**: lastWriteWins = true.
- **Heartbeat**: 30s automatic sync + optimistic UI updates.
