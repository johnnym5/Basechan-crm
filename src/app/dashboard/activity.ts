import { LeadStatus } from './lead';

export type ActivityType =
  | 'status_change'
  | 'note'
  | 'call'
  | 'meeting'
  | 'creation';

export type Activity = {
  id: string;
  type: ActivityType;
  timestamp: string;
  leadName: string;
  leadId: string;
  userName: string; // The user who performed the action
  details: {
    from?: LeadStatus;
    to?: LeadStatus;
    content?: string;
  };
};