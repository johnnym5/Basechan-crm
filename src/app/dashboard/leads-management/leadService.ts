import { dbOps } from '@/lib/db';
import type { Lead } from './columns';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

// The Lead type is extended to include an optional agent ID
export type LeadWithAgent = Lead & {
    agencyId?: string;
    assignedAgentId?: string;
    sourceCategory?: 'organic' | 'in_organic';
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

const agencyLeadRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'counselor', 'operations']);
const assignedLeadRoles = new Set<TrustedIdentity['role']>(['agent', 'sub-agent']);

function canReadLead(lead: LeadWithAgent, identity: TrustedIdentity): boolean {
    if (lead.agencyId !== identity.agencyId) return false;
    if (agencyLeadRoles.has(identity.role)) return true;
    return assignedLeadRoles.has(identity.role)
        && [lead.assignedAgentId, lead.assigned_staff_id, lead.ownerId].includes(identity.uid);
}

async function requireIdentity(): Promise<TrustedIdentity> {
    const identity = await getCurrentTrustedIdentity();
    if (!identity) throw new Error('Lead access requires an active agency account.');
    return identity;
}

async function requireLeadStaffIdentity(): Promise<TrustedIdentity> {
    const identity = await requireIdentity();
    if (!agencyLeadRoles.has(identity.role) && !assignedLeadRoles.has(identity.role)) {
        throw new Error('Lead records are available to staff accounts only.');
    }
    return identity;
}

async function getOwnedLead(leadId: string, identity: TrustedIdentity): Promise<LeadWithAgent> {
    const lead = await dbOps.getById<LeadWithAgent>('leads', leadId);
    if (!lead) throw new Error(`Lead ${leadId} not found`);
    if (lead.agencyId !== identity.agencyId) throw new Error('Lead does not belong to the active agency.');
    if (!canReadLead(lead, identity)) throw new Error('Lead is not assigned to the active agent.');
    return lead;
}

async function getOwnedLeads(leadIds: string[], identity: TrustedIdentity): Promise<LeadWithAgent[]> {
    const uniqueIds = [...new Set(leadIds)];
    if (uniqueIds.length !== leadIds.length) throw new Error('Duplicate lead IDs are not allowed.');
    const records = await Promise.all(uniqueIds.map((id) => getOwnedLead(id, identity)));
    return records;
}

export const leadService = {
    /** Creates a new lead and persists it to IndexedDB (queued for Firebase sync). */
    createLead: async (leadData: Omit<LeadWithAgent, 'id'>): Promise<LeadWithAgent> => {
        const identity = await requireLeadStaffIdentity();
        if (leadData.agencyId && leadData.agencyId !== identity.agencyId) {
            throw new Error('Lead agency does not match the authenticated account.');
        }
        const id = crypto.randomUUID();
        const now = Date.now();
        const { assigned_staff_id: _assignedStaffId, ownerId: _ownerId, ...agentSafeLeadData } = leadData;
        const newLead: LeadWithAgent = {
            ...(assignedLeadRoles.has(identity.role) ? agentSafeLeadData : leadData),
            id,
            agencyId: identity.agencyId,
            sourceCategory: leadData.sourceCategory ?? 'organic',
            ...(assignedLeadRoles.has(identity.role) ? { assignedAgentId: identity.uid } : {}),
            createdAt: now,
            updatedAt: now,
        } as LeadWithAgent;
        console.log(`[LeadService] Creating new lead: ${newLead.name}`);
        await dbOps.save('leads', newLead);
        return newLead;
    },

    getLeads: async (): Promise<LeadWithAgent[]> => {
        const identity = await getCurrentTrustedIdentity();
        if (!identity || (!agencyLeadRoles.has(identity.role) && !assignedLeadRoles.has(identity.role))) return [];
        const records = await dbOps.getAll<LeadWithAgent>('leads');
        return records.filter((lead) => canReadLead(lead, identity));
    },

    getLeadById: async (leadId: string): Promise<LeadWithAgent> => {
        const identity = await requireLeadStaffIdentity();
        return getOwnedLead(leadId, identity);
    },

    /** Updates an existing lead and persists changes to IndexedDB. */
    updateLead: async (leadId: string, updates: Partial<LeadWithAgent>): Promise<LeadWithAgent> => {
        const identity = await requireLeadStaffIdentity();
        const lead = await getOwnedLead(leadId, identity);
        if (updates.agencyId && updates.agencyId !== identity.agencyId) {
            throw new Error('Lead agency does not match the authenticated account.');
        }
        if (assignedLeadRoles.has(identity.role)
            && ['assignedAgentId', 'assigned_staff_id', 'ownerId'].some((field) =>
                field in updates && updates[field as keyof LeadWithAgent] !== lead[field as keyof LeadWithAgent])) {
            throw new Error('Only agency staff can change lead assignment.');
        }
        const updated: LeadWithAgent = { ...lead, ...updates, agencyId: identity.agencyId, updatedAt: Date.now() };
        await dbOps.save('leads', updated);
        return updated;
    },

    updateLeadStatus: async (leadId: string, status: Lead['status']): Promise<LeadWithAgent> => {
        return leadService.updateLead(leadId, { status });
    },

    batchUpdateLeadStatus: async (leadIds: string[], status: Lead['status']): Promise<LeadWithAgent[]> => {
        const identity = await requireLeadStaffIdentity();
        const leads = await getOwnedLeads(leadIds, identity);
        const updatedLeads = leads.map((lead) => ({
            ...lead, status, agencyId: identity.agencyId, updatedAt: Date.now(),
        }));
        for (const lead of updatedLeads) await dbOps.save('leads', lead);
        return updatedLeads;
    },

    batchAssignLeads: async (leadIds: string[], agentId: string): Promise<LeadWithAgent[]> => {
        const identity = await requireIdentity();
        if (!agencyLeadRoles.has(identity.role)) {
            throw new Error('Only agency staff can assign leads.');
        }
        const leads = await getOwnedLeads(leadIds, identity);
        const updatedLeads = leads.map((lead) => ({
            ...lead, assignedAgentId: agentId, agencyId: identity.agencyId, updatedAt: Date.now(),
        }));
        for (const lead of updatedLeads) await dbOps.save('leads', lead);
        return updatedLeads;
    },

    batchDeleteLeads: async (leadIds: string[]): Promise<string[]> => {
        const identity = await requireLeadStaffIdentity();
        if (identity.role !== 'admin' && identity.role !== 'superadmin') {
            throw new Error('Only administrators can delete leads.');
        }
        const leads = await getOwnedLeads(leadIds, identity);
        for (const lead of leads) await dbOps.delete('leads', lead.id);
        return leads.map((lead) => lead.id);
    },
};
