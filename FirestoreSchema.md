
# Firestore Production Schema (v2.0)

## Root Collections
- `users`: Personnel registry (staff, students, parents).
- `students`: SIS core dossiers.
- `schools`: Tenant settings and school metadata.
- `attendance`: Daily logs keyed by `studentId` and `date`.
- `invoices`: Financial transmissions and fee ledgers.
- `system_logs`: Audit trail for clinical operations.
- `messages`: Multi-channel communication threads.

## Security Protocol
- RBAC handled via `user.role` field.
- Tenant isolation via `schoolId` constraint in all queries.
- Denormalized UIDs for efficient authorization checks.
