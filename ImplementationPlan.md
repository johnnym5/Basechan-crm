# Implementation Plan — BSIHub Student CRM

## Summary
BSIHub is a high-performance, offline-first Student CRM designed as a deterministic operational command center. It manages the recruitment lifecycle through explicit rule-based logic, prioritizing local persistence via IndexedDB and secure synchronization with Firestore.

## Core Constraint
- **No AI Logic**: All system behaviors are deterministic and rule-based.
- **Explicit Automation**: Workflow triggers are defined by status-based conditions (e.g., IF [Status] THEN [Task]).
- **Standard Telemetry**: Analytics are generated via data aggregation and standard queries only.

## Milestones

### 1. Architecture & Persistence Node
- **Local Registry**: Implement IndexedDB adapter for primary storage of dossiers, tasks, and financials.
- **Sync Protocol**: Setup Firestore synchronization with one-time-consumption security flags.
- **Identity Registry**: Build custom Username/Passphrase auth system disconnected from third-party AI/Auth providers.

### 2. Operational Shell (HubSpot Design)
- **Fluid Layout**: Fixed hover-expand Sidebar (Dark) and Topbar (Light) with 8px grid system.
- **Mobile Pulse**: 100% responsive architecture with autonomous navigation sheet for small devices.
- **Navigation Node**: Dashboard, Students, Institutions, Pipeline, Tasks, Finance, Visa, Reports, Settings.

### 3. Registry & Dossier Management
- **High-Density Table**: Implement sortable/filterable registry for 1000+ records.
- **Dossier Profile**: Multi-tab interface (Overview, Timeline, Docs, Notes, Messages).
- **Institutional Directory**: Manual database of partner schools and programme requirements.

### 4. Rule-Based Pipeline Engine
- **Kanban Terminal**: Manual transitions across recruitment stages (Lead → Contacted → Applied → Reviewing → Accepted → Enrolled).
- **Workflow Automation**: IF student stage changes, THEN generate corresponding operational task (e.g., Accepted → "Initialize Visa Protocol").
- **Card Telemetry**: Display program and intake metadata on funnel cards.

### 5. Financial & Immigration Command
- **Deficit Indexing**: Real-time calculation of Proof of Funds (POF) gaps.
- **Voucher Terminal**: Generate and track Agency Invoices (Service Fees, Tuition).
- **Visa Milestones**: Track CAS issuance, IHS payments, and biometrics dates.

### 6. Analytics & Governance
- **Aggregated Telemetry**: Conversion ratios and counselor yield charts using Recharts.
- **Agency Control**: Branch governance and personnel registry management for Admins.
- **XLSX Manifest**: Professional Excel export node for offline auditing.
- **Audit Log**: Explicit clinical log of all governance and transition events.

## Verification Plan
- **Deterministic Test**: Trigger status changes and verify corresponding task generation.
- **Offline Stress Test**: Perform CRUD in Airplane Mode and verify IndexedDB persistence.
- **RBAC Audit**: Verify that Student and Counselor roles are strictly barred from restricted nodes.
