# basechan crm Master Blueprint - System Recreation Prompt

Use the following detailed instructions to recreate the professional-grade basechan crm Student Recruitment ERP/CRM.

## 1. Core Identity & Architecture
- **Name**: basechan crm (Basechan International ERP).
- **Tech Stack**: Next.js 15 (App Router), Firebase (Auth, Firestore), Tailwind CSS, ShadCN UI, Lucide Icons, Static Export (Spark Plan), IndexedDB (Offline-first sync).
- **Core Philosophy**: "Antigravity Engine" - An offline-first SIS/CRM that uses IndexedDB as the primary local store and synchronizes bi-directionally with Firestore when online.
- **Multi-Tenancy**: All data must be isolated via a mandatory `agencyId` field for SaaS scaling.

## 2. Design System
- **Philosophy**: Clean, minimal, data-first interface inspired by HubSpot CRM.
- **Typography**: Inter (Primary UI font).
- **Color Palette**: 
  - Primary Blue: #2563EB
  - Accent Gold: #D4AF37
  - Sidebar: Dark (#111827)
  - Background: Neutral Gray (#F9FAFB)
- **Layout**: Fixed left sidebar (collapsed by default on mobile, expands on hover on desktop), topbar with global search and notifications, scrollable main content with an 8px grid system.

## 3. Mandatory Modules
### A. Dashboard (Telemetry Node)
- Real-time recruitment metrics: Total Students, Incoming Leads, Success Rate, Task Progress.
- Global Activity Stream: Feed of recent personnel interactions.
- Agency Broadcasts: Notice board for high-priority administrative transmissions.

### B. Student Hub & Admissions Inflow
- Unified registry for "Student Profiles" and "Incoming Leads."
- **Lead Conversion**: Protocol to transition a lead into a registered student Profile.
- **Public Lead Form**: `/apply` page for students to submit interest, automatically captured as "New" leads.
- **Profile View**: Deep-dive terminal with tabs for Timeline (History), Intelligence (AI Matching), Applications, Vault (Files), Notes, Tasks, and Chat.

### C. Admissions Pipeline (Kanban)
- Drag-and-drop board with clinical stages: Lead, Contacted, Applied, Reviewing, Accepted, Enrolled.
- Status changes must trigger automated activities and tasks.

### D. Financial Hub & Ledger
- **Voucher Registry**: Management of invoices for agency fees and tuition. Supports partial payment recording.
- **POF Tracker**: Monitor Proof of Funds coverage vs. requirements with automated shortfall/deficit indexing.
- **Partner Yield**: Tracking and approval of recruitment commissions for agents.
- **Yield Calculator**: Internal tool for configuring service costs and interest rates.

### E. Visa Command Center
- Milestone tracking for CAS Issuance, IHS Payments, Biometrics Appointments, and Visa Decisions.

### F. Intelligence Center (Simulation)
- **Course Discovery**: Simulation matching student profiles with institutional databases.
- **School Search**: Web-registry discovery for finding new global institutions and programs.
- **Transcript Analysis**: Simulation for parsing academic documents to extract CGPA and degree metadata.

### G. Agency Control (Admin)
- **Personnel Registry**: RBAC (SuperAdmin, Admin, Counselor, Finance, Student, Agent).
- **Branch Management**: Regional hub configuration (e.g., Lagos, London).
- **System Audit Log**: Full transparency terminal recording all critical actions.
- **Data Migration Hub**: JSON Export/Import terminal for full database portability.

## 4. Specific Business Logic
- **Emergency Bypass**: Grant full `superadmin` access to `jegbase@gmail.com` regardless of registry status.
- **Naming Protocol**: Automatically rename all uploaded files to `[Student Name] [Category].pdf` upon ingestion.
- **Sync Engine**: Robust bi-directional sync worker that handles offline mutations and background cloud listener reconciliation.
- **RBAC Enforcement**: Use a custom `AuthContext` to manage permissions across all terminal nodes.

## 5. Security Protocol
- Firestore rules must enforce `agencyId` isolation.
- `isAdmin()` and `isOwner()` functions required for SaaS security.
- Direct read access for login lookup; gated write access for administrative roles.
