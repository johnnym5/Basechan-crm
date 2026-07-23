/**
 * applicationService.ts
 * Offline-first service for managing university applications.
 * Applications are stored as sub-documents on the parent student record
 * AND in a flat `applications` IndexedDB store for cross-student queries.
 */
import { dbOps } from '@/lib/db';
import type { Application, Student } from '@/lib/types';

export type ApplicationWithMeta = Application & {
    studentId: string;
    studentName?: string;
    destinationCountry?: string;
    campus?: string;
    studyLevel?: string;
    intake?: string;
};

export const applicationService = {
    /**
     * Creates a new application record, attaches it to the student's `applications[]`
     * array if available, and saves to IndexedDB. Supports calling as (studentId, appData) or (appData).
     */
    createApplication: async (
        studentIdOrData: string | Partial<ApplicationWithMeta>,
        appData?: Partial<ApplicationWithMeta>
    ): Promise<ApplicationWithMeta> => {
        const now = Date.now();
        const id = crypto.randomUUID();

        let resolvedStudentId = "";
        let dataToMerge: Partial<ApplicationWithMeta> = {};

        if (typeof studentIdOrData === "string") {
            resolvedStudentId = studentIdOrData;
            dataToMerge = appData || {};
        } else if (studentIdOrData && typeof studentIdOrData === "object") {
            dataToMerge = studentIdOrData;
            resolvedStudentId = studentIdOrData.studentId || crypto.randomUUID();
        } else {
            resolvedStudentId = crypto.randomUUID();
        }

        const newApp: ApplicationWithMeta = {
            id,
            studentId: resolvedStudentId,
            status: dataToMerge.status || 'Submitted',
            createdAt: now,
            updatedAt: now,
            ...(dataToMerge as ApplicationWithMeta),
        };

        console.log(`[ApplicationService] Creating application ${id} for student ${resolvedStudentId}`);

        // 1. Persist flat application record
        await dbOps.save('applications', newApp);

        // 2. Update student record if resolvedStudentId is valid
        if (typeof resolvedStudentId === 'string' && resolvedStudentId.trim() !== '') {
            try {
                const student = await dbOps.getById<Student>('students', resolvedStudentId);
                if (student) {
                    const existingApps: Application[] = student.applications || [];
                    const updatedStudent: Student = {
                        ...student,
                        applications: [...existingApps, newApp as unknown as Application],
                        updatedAt: now,
                    };
                    await dbOps.save('students', updatedStudent);
                }
            } catch (err) {
                console.warn(`[ApplicationService] Could not fetch student ${resolvedStudentId}`, err);
            }
        }

        return newApp;
    },

    /**
     * Fetches all applications from the flat applications store.
     */
    getAllApplications: async (): Promise<ApplicationWithMeta[]> => {
        console.log('[ApplicationService] Fetching all applications from IndexedDB');
        const raw = await dbOps.getAll<any>('applications');
        return raw.map((app) => ({
            ...app,
            studentId: typeof app.studentId === 'string' ? app.studentId : (app.studentId?.id || String(app.id || '')),
            studentName: app.studentName || (typeof app.studentId === 'object' ? app.studentId?.studentName : undefined),
        }));
    },

    /**
     * Fetches applications for a specific student.
     */
    getApplicationsByStudent: async (studentId: string): Promise<ApplicationWithMeta[]> => {
        if (!studentId) return [];
        const all = await dbOps.getAll<ApplicationWithMeta>('applications');
        return all.filter((a) => a.studentId === studentId);
    },

    /**
     * Updates an application's status.
     */
    updateApplicationStatus: async (
        applicationId: string,
        status: string
    ): Promise<ApplicationWithMeta> => {
        const app = await dbOps.getById<ApplicationWithMeta>('applications', applicationId);
        if (!app) throw new Error(`Application ${applicationId} not found`);
        const updated: ApplicationWithMeta = { ...app, status, updatedAt: Date.now() };
        await dbOps.save('applications', updated);
        return updated;
    },

    /**
     * Deletes an application from both flat store and student record.
     */
    deleteApplication: async (applicationId: string, studentId: string): Promise<void> => {
        await dbOps.delete('applications', applicationId);
        if (studentId) {
            const student = await dbOps.getById<Student>('students', studentId);
            if (student?.applications) {
                const updatedStudent: Student = {
                    ...student,
                    applications: student.applications.filter((a) => a.id !== applicationId),
                    updatedAt: Date.now(),
                };
                await dbOps.save('students', updatedStudent);
            }
        }
    },
};
