import { dbOps } from '@/lib/db';
import type { Lead } from '@/components/leads/columns';

// The Lead type is extended to include an optional agent ID
export type LeadWithAgent = Lead & {
    assignedAgentId?: string;
    createdAt?: number;
    updatedAt?: number;
    phone?: string;
    country?: string;
    state?: string;
    city?: string;
    gender?: string;
    birthday?: string;
    highestEducation?: string;
    areaOfInterest?: string;
    testscore?: string;
    destinationCountry?: string;
    utmSource?: string;
    comment?: string;
};

export const leadService = {
    /** Creates a new lead and persists it to IndexedDB (queued for Firebase sync). */
    createLead: async (leadData: Omit<LeadWithAgent, 'id'>): Promise<LeadWithAgent> => {
        const id = crypto.randomUUID();
        const now = Date.now();
        const newLead: LeadWithAgent = {
            ...leadData,
            id,
            createdAt: now,
            updatedAt: now,
        };
        console.log(`[LeadService] Creating new lead: ${newLead.name}`);
        await dbOps.save('leads', newLead);
        return newLead;
    },

    getLeads: async (): Promise<LeadWithAgent[]> => {
        console.log('[LeadService] Fetching all leads from IndexedDB');
        return await dbOps.getAll<LeadWithAgent>('leads');
    },

    /** Updates an existing lead and persists changes to IndexedDB. */
    updateLead: async (leadId: string, updates: Partial<LeadWithAgent>): Promise<LeadWithAgent> => {
        console.log(`[LeadService] Updating lead ${leadId}`);
        const lead = await dbOps.getById<LeadWithAgent>('leads', leadId);
        if (!lead) {
            throw new Error(`Lead ${leadId} not found`);
        }
        const updated: LeadWithAgent = { ...lead, ...updates, updatedAt: Date.now() };
        await dbOps.save('leads', updated);
        return updated;
    },

    updateLeadStatus: async (leadId: string, status: Lead['status']): Promise<LeadWithAgent> => {
        console.log(`[LeadService] Updating status for lead ${leadId} to ${status}`);
        const lead = await dbOps.getById<LeadWithAgent>('leads', leadId);
        if (!lead) {
            throw new Error('Lead not found');
        }
        const updated = { ...lead, status, updatedAt: Date.now() };
        await dbOps.save('leads', updated);
        return updated;
    },

    batchUpdateLeadStatus: async (leadIds: string[], status: Lead['status']): Promise<LeadWithAgent[]> => {
        console.log(`[LeadService] Batch updating status for ${leadIds.length} leads to ${status}`);
        const updatedLeads: LeadWithAgent[] = [];
        for (const id of leadIds) {
            const lead = await dbOps.getById<LeadWithAgent>('leads', id);
            if (lead) {
                const updated = { ...lead, status, updatedAt: Date.now() };
                await dbOps.save('leads', updated);
                updatedLeads.push(updated);
            }
        }
        return updatedLeads;
    },

    batchAssignLeads: async (leadIds: string[], agentId: string): Promise<LeadWithAgent[]> => {
        console.log(`[LeadService] Batch assigning ${leadIds.length} leads to agent ${agentId}`);
        const updatedLeads: LeadWithAgent[] = [];
        for (const id of leadIds) {
            const lead = await dbOps.getById<LeadWithAgent>('leads', id);
            if (lead) {
                const updated = { ...lead, assignedAgentId: agentId, updatedAt: Date.now() };
                await dbOps.save('leads', updated);
                updatedLeads.push(updated);
            }
        }
        return updatedLeads;
    },

    batchDeleteLeads: async (leadIds: string[]): Promise<string[]> => {
        console.log(`[LeadService] Batch deleting ${leadIds.length} leads`);
        for (const id of leadIds) {
            await dbOps.delete('leads', id);
        }
        return leadIds;
    },
};