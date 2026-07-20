import { create } from 'zustand';
import { Lead, LeadStatus } from '@/types/lead';
import { Student } from '@/types/student';
import * as leadService from '@/lib/services/leadService';
import { useStudentStore } from './useStudentStore';

type LeadState = {
  leads: Lead[];
  selectedLeads: string[];
  fetchLeads: () => Promise<void>;
  updateLeadStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  batchUpdateLeadStatus: (
    leadIds: string[],
    status: LeadStatus,
  ) => Promise<void>;
  batchDeleteLeads: (leadIds: string[]) => Promise<Lead[]>;
  restoreLeads: (leads: Lead[]) => Promise<void>;
  logLeadActivity: (
    leadId: string,
    activity: { type: 'Note' | 'Call' | 'Meeting'; content: string },
  ) => Promise<void>;
  createLead: (
    leadData: Pick<Lead, 'name' | 'email' | 'phone' | 'country' | 'studyGoal'>,
  ) => Promise<void>;
  convertLead: (
    leadId: string,
    studentData: Pick<
      Student,
      'nationality' | 'academicLevel' | 'preferredDestination' | 'preferredIntake'
    >,
  ) => Promise<void>;
  batchAssignLeads: (leadIds: string[], agentId: string) => Promise<void>;
  setSelectedLeads: (selected: string[]) => void;
  clearSelection: () => void;
};

export const useLeadStore = create<LeadState>((set, get) => ({
  leads: [],
  selectedLeads: [],

  fetchLeads: async () => {
    const leads = await leadService.getLeads();
    set({ leads, selectedLeads: [] });
  },

  updateLeadStatus: async (leadId, status) => {
    const updatedLead = await leadService.updateLeadStatus(leadId, status);
    set(state => ({
      leads: state.leads.map(l => (l.id === leadId ? updatedLead : l)),
    }));
  },

  batchUpdateLeadStatus: async (leadIds, status) => {
    const updatedLeads = await leadService.batchUpdateLeadStatus(leadIds, status);
    const updatedLeadMap = new Map(updatedLeads.map(l => [l.id, l]));
    set(state => ({
      leads: state.leads.map(
        l => updatedLeadMap.get(l.id) || l,
      ),
    }));
    get().clearSelection();
  },

  batchDeleteLeads: async leadIds => {
    const deletedLeads = await leadService.batchDeleteLeads(leadIds);
    const deletedIdSet = new Set(deletedLeads.map(l => l.id));
    set(state => ({
      leads: state.leads.filter(l => !deletedIdSet.has(l.id)),
    }));
    get().clearSelection();
    return deletedLeads;
  },

  restoreLeads: async leadsToRestore => {
    const restoredLeads = await leadService.restoreLeads(leadsToRestore);
    set(state => ({
      leads: [...state.leads, ...restoredLeads].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    }));
  },

  logLeadActivity: async (leadId, activity) => {
    // This is an optimistic action. The UI will update instantly.
    // The service call happens in the background and just logs to the console for now.
    await leadService.logLeadActivity(leadId, activity);
    // In a real app with a live backend, you might refetch activities here or receive a websocket update.
  },

  createLead: async leadData => {
    const newLead = await leadService.createLead(leadData);
    set(state => ({
      leads: [newLead, ...state.leads],
    }));
  },

  convertLead: async (leadId, studentData) => {
    const { updatedLead, newStudent } =
      await leadService.convertLeadToStudent(leadId, studentData);
    set(state => ({
      leads: state.leads.map(l => (l.id === leadId ? updatedLead : l)),
    }));
    useStudentStore.getState().addStudent(newStudent);
    console.log('Lead converted and UI state updated.');
  },

  batchAssignLeads: async (leadIds, agentId) => {
    // The service function is a mock, so it doesn't return meaningful updates.
    // In a real app, you'd get the updated leads back and update the state.
    await leadService.batchAssignLeads(leadIds, agentId);
    // For now, we just clear the selection.
    get().clearSelection();
  },

  setSelectedLeads: selected => {
    set({ selectedLeads: selected });
  },

  clearSelection: () => {
    set({ selectedLeads: [] });
  },
}));