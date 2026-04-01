# Implementation Plan — BSIHub Student CRM (Production v1.0)

## Summary
BSIHub is a high-performance, offline-first Student CRM designed as a deterministic operational command center. It manages the recruitment lifecycle through explicit rule-based logic, prioritizing local persistence via IndexedDB and secure synchronization with Firestore.

## Core Objective: The CRM Engine
The system functions as a real-time interaction log where every action generates a deterministic record. Students represent the data, Activities represent the history, Tasks represent the execution, and the Pipeline represents the flow.

## Database Structure (Production Schema)

### Root Collections
- `users`: Personnel registry for agency staff and students.
- `students`: Primary recruitment dossiers (The data).
- `tasks`: Operational directives and deadlines (The execution).
- `activities`: The Interaction Stream (The history/backbone).
- `documents`: Student asset vault metadata.
- `settings`: Global agency and system configuration.

### Entity Schemas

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
- `createdAt`: Timestamp (Sorted DESC)

#### documents
- `id`: Unique identifier
- `studentId`: Link to dossier
- `name`: File name
- `url`: Storage reference
- `category`: [id, certificate, application, financial]
- `uploadedBy`: Personnel ID
- `createdAt`: Timestamp

## Activity Timeline System (Core CRM Engine)
This is the central nervous system of BSIHub. Every interaction = 1 activity record.

### Auto-Generated Activities
- **Student Created** → Activity: "Dossier Initialized"
- **Status/Stage Change** → Activity: "Status Protocol Updated"
- **Task Created** → Activity: "New Operational Task"
- **Document Uploaded** → Activity: "Asset Ingested"

### Manual Activities
Users can log:
- **Call**, **Email**, **Meeting**, **Note**

### UI/UX Rules
- **Timeline-First**: The Timeline is the default tab in the Student Profile.
- **Ordering**: Strictly sorted by `createdAt` DESC for real-time visibility.

## Student Profile UI Structure
The profile terminal follows a "History-First" approach:
1. **Timeline (Default)**: Full interaction stream.
2. **Overview**: Clinical metadata summary.
3. **Documents**: The asset vault.
4. **Notes**: Internal counselor observations.
5. **Tasks**: Active operational directives.

## Offline-First Model
- **Primary Storage**: IndexedDB (Local Registry).
- **Sync Layer**: Firestore (Cloud Registry).
- **Strategy**: user action → save to IndexedDB (UI updates instantly) → sync to Firestore in background.
- **Conflict Strategy**: lastWriteWins = true.

## AI Restriction
- **No AI Logic**: 100% deterministic, rule-based behavior. No generative nodes.
