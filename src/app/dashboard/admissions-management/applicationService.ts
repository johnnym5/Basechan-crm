/** Offline-first application access scoped to trusted agency claims and student links. */
import { dbOps } from '@/lib/db';
import type { Application, Student, UserRole } from '@/lib/types';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';
import type { TrustedIdentity } from '@/lib/security/auth-claims';
import { canReadStudent } from '@/lib/security/student-access';

export type ApplicationWithMeta = Application & {
    agencyId: string;
    studentId: string;
    studentName?: string;
    destinationCountry?: string;
    campus?: string;
    studyLevel?: string;
    intake?: string;
};

const agencyWideRoles: UserRole[] = ['admin', 'superadmin', 'counselor', 'operations'];
const applicationStaffRoles: UserRole[] = [...agencyWideRoles, 'agent', 'sub-agent'];
const validApplicationStages = new Set([
    'Started & Submitted For Options', 'Review And Course Finalization', 'Application Fee Paid', 'Submitted',
    'LOA/OL', 'Tuition Fee Paid', 'CAS Received', 'Visa Approved', 'Enrolled & Closed', 'Cancel Withdrawn',
    'Refund Required', 'Offer Letter Expired', 'Refund & Closed', 'Rejection From Institution', 'Other',
]);

async function requireIdentity(): Promise<TrustedIdentity> {
    const identity = await getCurrentTrustedIdentity();
    if (!identity) throw new Error('Application access requires an active agency account.');
    return identity;
}

async function getLinkedStudent(studentId: string, identity: TrustedIdentity): Promise<Student> {
    if (!studentId) throw new Error('A linked student is required for an application.');
    const student = await dbOps.getById<Student>('students', studentId);
    if (!student || student.agencyId !== identity.agencyId) {
        throw new Error('Student is unavailable in the active agency.');
    }
    return student;
}

async function studentIdsVisibleTo(identity: TrustedIdentity): Promise<Set<string>> {
    const students = await dbOps.getAll<Student>('students');
    return new Set(students.filter((student) => canReadStudent(student, identity)).map((student) => student.id));
}

async function getOwnedApplication(applicationId: string, identity: TrustedIdentity): Promise<ApplicationWithMeta> {
    let app = await dbOps.getById<ApplicationWithMeta>('applications', applicationId);
    if (!app) {
        const students = await dbOps.getAll<Student>('students');
        const student = students.find((candidate) => candidate.agencyId === identity.agencyId
            && canReadStudent(candidate, identity)
            && candidate.applications?.some((application) => application.id === applicationId));
        const embedded = student?.applications?.find((application) => application.id === applicationId);
        if (student && embedded) {
            app = normalizeApplication({
                ...embedded,
                agencyId: student.agencyId,
                studentId: student.id,
                studentName: student.name,
                studentEmail: student.email,
                studentPhone: student.phone,
            } as ApplicationWithMeta);
        }
    }
    if (!app || app.agencyId !== identity.agencyId) {
        throw new Error('Application is unavailable in the active agency.');
    }
    if (!applicationStaffRoles.includes(identity.role)) {
        const visibleStudentIds = await studentIdsVisibleTo(identity);
        if (!visibleStudentIds.has(app.studentId)) {
            throw new Error('Application is not linked to the active account.');
        }
    } else if (identity.role === 'agent' || identity.role === 'sub-agent') {
        const student = await getLinkedStudent(app.studentId, identity);
        if (student.assignedAgentId !== identity.uid) throw new Error('Application is not assigned to the active account.');
    }
    return app;
}

async function assertCanWriteForStudent(student: Student, identity: TrustedIdentity, operation: 'create' | 'update') {
    if (agencyWideRoles.includes(identity.role)) return;
    if (operation === 'update' && applicationStaffRoles.includes(identity.role)
        && student.assignedAgentId === identity.uid) return;
    throw new Error(`The active role cannot ${operation} applications for this student.`);
}

function normalizeApplication(app: ApplicationWithMeta): ApplicationWithMeta {
    const studentId = typeof app.studentId === 'string'
        ? app.studentId
        : String((app.studentId as unknown as { id?: string })?.id || app.id || '');
    const studentName = app.studentName || (typeof app.studentId === 'object'
        ? (app.studentId as unknown as { studentName?: string }).studentName
        : undefined);
    return { ...app, studentId, studentName };
}

function applicationUpdatedAt(app: ApplicationWithMeta): number {
    const value: unknown = app.updatedAt ?? app.createdAt;
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (value instanceof Date) return value.getTime();
    if (typeof value === 'object' && value !== null && 'toMillis' in value
        && typeof value.toMillis === 'function') {
        return value.toMillis();
    }
    return 0;
}

function uniqueApplicationIds(ids: string[]): string[] {
    const uniqueIds = [...new Set(ids)];
    if (uniqueIds.some((id) => !id) || uniqueIds.length !== ids.length) {
        throw new Error('Application selections must contain unique, valid IDs.');
    }
    return uniqueIds;
}

function stageForStatus(status: string): string {
    if (validApplicationStages.has(status)) return status;
    switch (status.toLowerCase()) {
        case 'pending':
        case 'started': return 'Started & Submitted For Options';
        case 'under review': return 'Review And Course Finalization';
        case 'conditional':
        case 'accepted': return 'LOA/OL';
        case 'enrolled': return 'Enrolled & Closed';
        case 'rejected': return 'Rejection From Institution';
        case 'withdrawn': return 'Cancel Withdrawn';
        case 'deferred': return 'Other';
        default: return status;
    }
}

function validatedStageForStatus(status: string): string {
    const stage = stageForStatus(status.trim());
    if (!status.trim() || !validApplicationStages.has(stage)) {
        throw new Error('Choose a valid application pipeline stage.');
    }
    return stage;
}

async function updateEmbeddedApplications(
    students: Student[],
    updates: Map<string, ApplicationWithMeta | null>,
): Promise<void> {
    const now = Date.now();
    for (const student of students) {
        const existingApplications = student.applications || [];
        const existingIds = new Set(existingApplications.map((item) => item.id));
        const applications = existingApplications.flatMap((item) => {
            if (!updates.has(item.id)) return [item];
            const update = updates.get(item.id);
            return update ? [update as Application] : [];
        });
        for (const [applicationId, update] of updates) {
            if (update && update.studentId === student.id && !existingIds.has(applicationId)) {
                applications.push(update as Application);
            }
        }
        await dbOps.save('students', { ...student, applications, updatedAt: now });
    }
}

function mergeApplicationRecords(rootRecords: ApplicationWithMeta[], students: Student[], agencyId: string): ApplicationWithMeta[] {
    const merged = new Map<string, ApplicationWithMeta>();
    for (const student of students) {
        for (const embedded of student.applications || []) {
            if (!embedded.id) continue;
            const normalized = normalizeApplication({
                ...embedded,
                agencyId,
                studentId: student.id,
                studentName: student.name,
                studentEmail: student.email,
                studentPhone: student.phone,
            } as ApplicationWithMeta);
            const current = merged.get(embedded.id);
            if (!current || applicationUpdatedAt(normalized) >= applicationUpdatedAt(current)) {
                merged.set(embedded.id, normalized);
            }
        }
    }
    for (const application of rootRecords) {
        if (application.agencyId !== agencyId) continue;
        const normalized = normalizeApplication(application);
        const current = merged.get(application.id);
        if (!current || applicationUpdatedAt(normalized) >= applicationUpdatedAt(current)) {
            merged.set(application.id, normalized);
        }
    }
    return [...merged.values()];
}

export const applicationService = {
    createApplication: async (
        studentIdOrData: string | Partial<ApplicationWithMeta>,
        appData?: Partial<ApplicationWithMeta>
    ): Promise<ApplicationWithMeta> => {
        const identity = await requireIdentity();
        const data = typeof studentIdOrData === 'string' ? { ...appData, studentId: studentIdOrData } : studentIdOrData;
        if (data.agencyId && data.agencyId !== identity.agencyId) {
            throw new Error('Application agency does not match the authenticated account.');
        }
        const studentId = typeof data.studentId === 'string' ? data.studentId : '';
        const student = await getLinkedStudent(studentId, identity);
        await assertCanWriteForStudent(student, identity, 'create');

        const now = Date.now();
        if (data.stage !== undefined && typeof data.stage !== 'string') {
            throw new Error('Choose a valid application pipeline stage.');
        }
        const initialStatus = typeof data.status === 'string' && data.status.trim()
            ? data.status.trim()
            : typeof data.stage === 'string' ? data.stage.trim() : 'Submitted';
        const stageInput = typeof data.stage === 'string' ? data.stage : initialStatus;
        const initialStage = validatedStageForStatus(stageInput);
        if (initialStage !== validatedStageForStatus(initialStatus)) {
            throw new Error('Application status and stage must describe the same pipeline step.');
        }
        const application: ApplicationWithMeta = {
            ...data,
            id: crypto.randomUUID(),
            agencyId: identity.agencyId,
            studentId: student.id,
            studentName: data.studentName || student.name,
            studentEmail: data.studentEmail || student.email,
            studentPhone: data.studentPhone || student.phone,
            status: initialStatus,
            stage: initialStage,
            stageHistory: [{ stage: initialStage, changedAt: now, changedBy: identity.uid }],
            createdAt: now,
            updatedAt: now,
            university: data.university || student.university || '',
            program: data.program || student.program || student.areaOfInterest || '',
        } as ApplicationWithMeta;

        await dbOps.save('applications', application);
        const updatedStudent: Student = {
            ...student,
            applications: [...(student.applications || []).filter((item) => item.id !== application.id), application as Application],
            updatedAt: now,
        };
        await dbOps.save('students', updatedStudent);
        return application;
    },

    getAllApplications: async (): Promise<ApplicationWithMeta[]> => {
        const identity = await getCurrentTrustedIdentity();
        if (!identity) return [];
        const [raw, visibleStudents] = await Promise.all([
            dbOps.getAll<ApplicationWithMeta>('applications'),
            dbOps.getAll<Student>('students').then((students) => students.filter((student) => canReadStudent(student, identity))),
        ]);
        const visibleStudentIds = new Set(visibleStudents.map((student) => student.id));
        return mergeApplicationRecords(raw.filter((app) => app.agencyId === identity.agencyId && visibleStudentIds.has(app.studentId)), visibleStudents, identity.agencyId)
            .filter((app) => visibleStudentIds.has(app.studentId));
    },

    getApplicationsByStudent: async (studentId: string): Promise<ApplicationWithMeta[]> => {
        if (!studentId) return [];
        const identity = await requireIdentity();
        const student = await getLinkedStudent(studentId, identity);
        const visibleStudentIds = await studentIdsVisibleTo(identity);
        if (!visibleStudentIds.has(student.id)) throw new Error('Student is unavailable to the active account.');
        const [all, studentRecords] = await Promise.all([
            dbOps.getAll<ApplicationWithMeta>('applications'),
            dbOps.getAll<Student>('students').then((students) => students.filter((candidate) => canReadStudent(candidate, identity))),
        ]);
        return mergeApplicationRecords(all.filter((app) => app.agencyId === identity.agencyId), studentRecords, identity.agencyId)
            .filter((app) => app.studentId === student.id);
    },

    updateApplicationStatus: async (applicationId: string, status: string): Promise<ApplicationWithMeta> => {
        const [updated] = await applicationService.updateApplicationsStatus([applicationId], status);
        return updated;
    },

    updateApplicationsStatus: async (applicationIds: string[], status: string): Promise<ApplicationWithMeta[]> => {
        const identity = await requireIdentity();
        const ids = uniqueApplicationIds(applicationIds);
        const nextStatus = status.trim();
        const nextStage = validatedStageForStatus(nextStatus);
        const apps = await Promise.all(ids.map((id) => getOwnedApplication(id, identity)));
        const students = await Promise.all(apps.map((app) => getLinkedStudent(app.studentId, identity)));
        for (const student of students) await assertCanWriteForStudent(student, identity, 'update');

        const now = Date.now();
        const updated = apps.map((app) => {
            const previousStage = typeof app.stage === 'string' ? app.stage : app.status;
            const history = Array.isArray(app.stageHistory)
                ? app.stageHistory as { stage?: unknown; changedAt?: unknown; changedBy?: unknown }[]
                : [];
            return {
                ...app,
                status: nextStatus,
                stage: nextStage,
                ...(previousStage !== nextStage ? { stageHistory: [...history, { stage: nextStage, changedAt: now, changedBy: identity.uid }] } : {}),
                updatedAt: now,
            };
        });
        for (const app of updated) await dbOps.save('applications', app);
        const studentById = new Map(students.map((student) => [student.id, student]));
        const changedStudentIds = new Set(students.map((student) => student.id));
        const updatedByAppId = new Map(updated.map((app) => [app.id, app]));
        await updateEmbeddedApplications(
            [...changedStudentIds].map((id) => studentById.get(id)!),
            updatedByAppId,
        );
        return updated;
    },

    updateApplication: async (
        applicationId: string,
        changes: Partial<ApplicationWithMeta>,
    ): Promise<ApplicationWithMeta> => {
        const identity = await requireIdentity();
        if (Object.prototype.hasOwnProperty.call(changes, 'stage') && typeof changes.stage !== 'string') {
            throw new Error('Choose a valid application pipeline stage.');
        }
        if (Object.prototype.hasOwnProperty.call(changes, 'status') && typeof changes.status !== 'string') {
            throw new Error('Choose a valid application status.');
        }
        if (changes.id || changes.agencyId || changes.studentId) {
            throw new Error('Application identity and student links cannot be changed.');
        }
        const app = await getOwnedApplication(applicationId, identity);
        const student = await getLinkedStudent(app.studentId, identity);
        await assertCanWriteForStudent(student, identity, 'update');
        if (!agencyWideRoles.includes(identity.role)
            && ['assignedStaff', 'assignedAgentId'].some((field) =>
                Object.prototype.hasOwnProperty.call(changes, field)
                && changes[field as keyof ApplicationWithMeta] !== app[field as keyof ApplicationWithMeta])) {
            throw new Error('Only agency staff can change application assignment.');
        }
        const stageProvided = typeof changes.stage === 'string';
        const statusProvided = typeof changes.status === 'string';
        const requestedStage = typeof changes.stage === 'string' ? changes.stage : changes.status ?? app.status;
        const nextStage = stageProvided || statusProvided ? validatedStageForStatus(requestedStage) : undefined;
        if (stageProvided && statusProvided && nextStage !== validatedStageForStatus(changes.status!)) {
            throw new Error('Application status and stage must describe the same pipeline step.');
        }
        const editableKeys = [
            'university', 'program', 'campus', 'studyLevel', 'intake', 'intakeMonth', 'intakeYear',
            'destinationCountry', 'stage', 'status', 'assignedStaff', 'assignedAgentId', 'vendor',
            'flagged', 'notes', 'callLogs',
        ] as const;
        const unsupported = Object.keys(changes).filter((key) => !editableKeys.includes(key as typeof editableKeys[number]));
        if (unsupported.length) throw new Error(`Unsupported application fields: ${unsupported.join(', ')}.`);
        const now = Date.now();
        const previousStage = typeof app.stage === 'string' ? app.stage : stageForStatus(app.status);
        const nextStatus = typeof changes.status === 'string'
            ? changes.status.trim()
            : typeof changes.stage === 'string' ? changes.stage.trim() : app.status;
        const history = Array.isArray(app.stageHistory)
            ? app.stageHistory as { stage?: unknown; changedAt?: unknown; changedBy?: unknown }[]
            : [];
        const updated = {
            ...app,
            ...changes,
            ...(stageProvided || statusProvided ? {
                stage: nextStage,
                status: nextStatus,
                stageHistory: previousStage !== nextStage
                    ? [...history, { stage: nextStage, changedAt: now, changedBy: identity.uid }]
                    : history,
            } : {}),
            agencyId: identity.agencyId,
            updatedAt: now,
        };
        await dbOps.save('applications', updated);
        await updateEmbeddedApplications([student], new Map([[app.id, updated]]));
        return updated;
    },

    deleteApplications: async (applicationIds: string[]): Promise<string[]> => {
        const identity = await requireIdentity();
        if (!['admin', 'superadmin'].includes(identity.role)) {
            throw new Error('Only an agency administrator can delete applications.');
        }
        const ids = uniqueApplicationIds(applicationIds);
        const apps = await Promise.all(ids.map((id) => getOwnedApplication(id, identity)));
        const students = await Promise.all(apps.map((app) => getLinkedStudent(app.studentId, identity)));
        for (const app of apps) await dbOps.delete('applications', app.id);
        const removedByAppId = new Map(apps.map((app) => [app.id, null]));
        const uniqueStudents = [...new Map(students.map((student) => [student.id, student])).values()];
        await updateEmbeddedApplications(uniqueStudents, removedByAppId);
        return apps.map((app) => app.id);
    },

    deleteApplication: async (applicationId: string, studentId: string): Promise<void> => {
        const identity = await requireIdentity();
        const app = await getOwnedApplication(applicationId, identity);
        if (studentId && app.studentId !== studentId) throw new Error('Application student link does not match.');
        await applicationService.deleteApplications([applicationId]);
    },
};
