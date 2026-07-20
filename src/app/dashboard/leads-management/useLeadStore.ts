import { create } from 'zustand';
import type { LeadWithAgent } from './leadService';

interface LeadState {
    leads: LeadWithAgent[];
    setLeads: (leads: LeadWithAgent[]) => void;
    updateLead: (leadId: string, updates: Partial<LeadWithAgent>) => void;
    deleteLeads: (leadIds: string[]) => void;
}

export const useLeadStore = create<LeadState>((set) => ({
    leads: [],
    setLeads: (leads) => set({ leads }),
    updateLead: (leadId, updates) => set((state) => ({
        leads: state.leads.map(lead =>
            lead.id === leadId ? { ...lead, ...updates } : lead
        )
    })),
    deleteLeads: (leadIds) => set((state) => ({
        leads: state.leads.filter(lead => !leadIds.includes(lead.id))
    })),
}));