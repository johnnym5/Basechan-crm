import { Cog, Users, Droplets, Briefcase } from 'lucide-react';
import { useSettingsStore } from '@/store/useSettingsStore'; // Note: This import might need adjustment if you keep both stores.

export type FieldKey = keyof Omit<ReturnType<typeof useSettingsStore.getState>, 'addOption' | 'updateOption' | 'deleteOption'>;

export interface SettingItem {
  id: string;
  title: string;
  description: string;
  isNew?: boolean;
  modal: 'admin-setting' | 'manage-options';
  modalData: {
    settingId?: string;
    fieldKey?: FieldKey;
    title?: string;
  };
  allowedRoles?: string[];
}

export interface SettingsCategory {
  id: string;
  title: string;
  icon: React.ElementType;
  items: SettingItem[];
}

export const settingsMap: SettingsCategory[] = [
  {
    id: 'general',
    title: 'General',
    icon: Cog,
    items: [
      { id: 'company-profile', title: 'Company Profile', description: 'Update your company name, logo, and contact information.', modal: 'admin-setting', modalData: { settingId: 'company-profile' }, allowedRoles: ['Admin'] },
    ],
  },
  {
    id: 'customization',
    title: 'Customization',
    icon: Droplets,
    items: [
      { id: 'manage-destinations', title: 'Destination Countries', description: 'Manage destination countries for leads and applications.', isNew: true, modal: 'manage-options', modalData: { fieldKey: 'destinationCountries', title: 'Destination Countries' }, allowedRoles: ['Admin'] },
      { id: 'manage-utm-sources', title: 'UTM Sources', description: 'Add or remove lead acquisition sources.', isNew: true, modal: 'manage-options', modalData: { fieldKey: 'utmSources', title: 'UTM Sources' }, allowedRoles: ['Admin', 'Marketing'] },
      { id: 'manage-study-levels', title: 'Study Levels', description: 'Manage academic levels for applications.', isNew: true, modal: 'manage-options', modalData: { fieldKey: 'studyLevels', title: 'Study Levels' }, allowedRoles: ['Admin', 'Counselor'] },
    ],
  },
  {
    id: 'leads-customer',
    title: 'Leads & Customer',
    icon: Users,
    items: [
        { id: 'lead-source', title: 'Lead Source', description: 'Define where your leads come from (website, referral, etc.)', modal: 'admin-setting', modalData: { settingId: 'lead-source', title: 'Lead Source' }, allowedRoles: ['Admin', 'Marketing'] },
        { id: 'lead-medium', title: 'Lead Medium', description: 'Specify communication channels used to reach leads', modal: 'admin-setting', modalData: { settingId: 'lead-medium', title: 'Lead Medium' }, allowedRoles: ['Admin', 'Marketing'] },
        { id: 'lead-stages', title: 'Lead Stages', description: 'Configure and maintain stages for lead lifecycle tracking', modal: 'admin-setting', modalData: { settingId: 'lead-stages', title: 'Lead Stages' }, allowedRoles: ['Admin'] },
    ],
  },
  {
    id: 'team-management',
    title: 'Team & Agent Management',
    icon: Briefcase,
    items: [
      { id: 'user-management', title: 'Users & Agents', description: 'Manage system access, agent profiles, roles, and active statuses.', isNew: false, modal: 'admin-setting', modalData: { settingId: 'user-management', title: 'Users & Agents' }, allowedRoles: ['Admin'] },
      { id: 'agent-csv-fields', title: 'Agent CSV Fields', description: 'Customize field mapping for bulk agent/employee data import', modal: 'admin-setting', modalData: { settingId: 'agent-csv-fields' }, allowedRoles: ['Admin'] },
    ],
  }
];