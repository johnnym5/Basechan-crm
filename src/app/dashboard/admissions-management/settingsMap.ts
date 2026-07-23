import {
    Users,
    TrendingUp,
    FileText,
    Wallet,
    Briefcase,
    LayoutDashboard,
    MessageSquare,
    Settings,
    type LucideIcon,
} from 'lucide-react';

export interface SettingNode {
    id: string;
    title: string;
    description: string;
    isNew?: boolean;
}

export interface SettingsCategory {
    id: string;
    title: string;
    icon: LucideIcon;
    items: SettingNode[];
}

export const settingsMap: SettingsCategory[] = [
    {
        id: 'leads-customer',
        title: 'Leads & Customer',
        icon: Users,
        items: [
            { id: 'lead-source', title: 'Lead Source', description: 'Define where your leads come from (website, referral, advertising, etc.)' },
            { id: 'lead-medium', title: 'Lead Medium', description: 'Specify communication channels used to reach leads' },
            { id: 'lead-stages', title: 'Lead Stages', description: 'Configure and maintain stages for lead lifecycle tracking' },
            { id: 'subjects', title: 'Subjects', description: 'Subject Description' },
            { id: 'manage-sub-status', title: 'Manage Sub Status', description: 'Define sub-status values used within lead and application workflows' },
            { id: 'application-status', title: 'Application Status', description: 'Manage status options used in the application process' },
            { id: 'application-reasons', title: 'Application Reasons', description: 'Configure reason lists used during application decisions and updates' },
            { id: 'application-stage-reasons', title: 'Application Stage Reasons', description: 'Manage application cancel stage reasons' },
            { id: 'lead-csv-fields', title: 'Lead CSV Fields', description: 'Map and customize fields for bulk lead import via CSV files' },
            { id: 'archived-lead', title: 'Archived Lead', description: 'Manage retention policies and access to archived or inactive leads' },
            { id: 'manage-tags', title: 'Manage Tags', description: 'Create custom tags to categorize and organize leads and customers' },
            { id: 'testimonials', title: 'Testimonials', description: 'Collect, manage, and display customer testimonials and reviews' },
            { id: 'banner-articles', title: 'Banner Articles', description: 'Manage banner articles for the website' },
            { id: 'client-services', title: 'Client Services', description: 'Define and maintain service offerings available to clients' },
            { id: 'lead-health-settings', title: 'Lead Health Settings', description: 'Configure the day thresholds that colour leads green, yellow or red by recency of contact', isNew: true },
            { id: 'lead-interaction-score-settings', title: 'Lead Interaction Score Settings', description: 'Configure the interaction count thresholds that score leads low, medium or high by engagement', isNew: true },
        ],
    },
    {
        id: 'sales-deals',
        title: 'Sales & Deals',
        icon: TrendingUp,
        items: [
            { id: 'deals', title: 'Deals', description: 'Configure deal pipelines, stages, and sales workflow automation' },
            { id: 'deal-type', title: 'Deal Type', description: 'Define different deal categories (new business, renewal, upsell, etc.)' },
            { id: 'agreements', title: 'Agreements', description: 'Manage contract templates, terms, and service level agreements' },
        ],
    },
    {
        id: 'document-management',
        title: 'Document & File',
        icon: FileText,
        items: [
            { id: 'document-types', title: 'Document Types', description: 'Define document categories (contracts, invoices, reports, etc.)' },
            { id: 'document-roles', title: 'Document Roles', description: 'Set permission levels for who can view, edit, or approve documents' },
            { id: 'document-checklist', title: 'Document Checklist', description: 'Create verification checklists for document review workflows' },
            { id: 'lead-checklist', title: 'Lead Checklist', description: 'Manage the document checklist required for leads' },
            { id: 'program-checklist', title: 'Program Checklist', description: 'Define required documents for specific programs or service packages' },
            { id: 'services-document-checklist', title: 'Services Document Checklist', description: 'Specify mandatory documents needed for each service type' },
            { id: 'scholarship-checklist', title: 'Scholarship Checklist', description: 'Add scholarship for the programs.' },
            { id: 'archived-documents', title: 'Archived Documents', description: 'Configure retention policies and access controls for archived files' },
        ],
    },
    {
        id: 'financial-payments',
        title: 'Financial & Payments',
        icon: Wallet,
        items: [
            { id: 'bank-accounts', title: 'Bank Accounts', description: 'Add and manage bank accounts for receiving payments and payouts' },
            { id: 'payment-types', title: 'Payment Types', description: 'Configure accepted payment methods (credit card, bank transfer, cash, etc.)' },
            { id: 'invoice-reasons', title: 'Invoice Reasons', description: 'Manage reason types used for invoice notes and adjustments' },
            { id: 'taxes', title: 'Taxes', description: 'Set up tax rates, exemptions, and regional tax compliance rules' },
            { id: 'budget', title: 'Budget', description: 'Define budget allocations, spending limits, and financial alerts' },
            { id: 'discounts', title: 'Discounts', description: 'Create discount rules, promotional codes, and pricing adjustments' },
            { id: 'vouchers', title: 'Vouchers', description: 'Generate and manage voucher codes for customer incentives' },
            { id: 'voucher-type', title: 'Voucher Type', description: 'Define voucher categories (gift cards, credit notes, promotional vouchers)' },
            { id: 'update-categories', title: 'Update Categories', description: 'Manage categories for financial updates and accounting reports' },
        ],
    },
    {
        id: 'team-agent',
        title: 'Team & Agent',
        icon: Briefcase,
        items: [
            { id: 'user-management', title: 'Users & Agents', description: 'Manage system access, agent profiles, roles, and active statuses.' },
            { id: 'agent-csv-fields', title: 'Agent CSV Fields', description: 'Customize field mapping for bulk agent/employee data import' },
        ],
    },
    {
        id: 'dashboard-reports',
        title: 'Dashboard & Reports',
        icon: LayoutDashboard,
        items: [
            { id: 'agent-dashboard-settings', title: 'Agent Dashboard Settings', description: 'Configure agent dashboard layout and display preferences' },
            { id: 'red-flag-settings', title: 'Red Flag Settings', description: 'Define duration thresholds between stages to flag stuck leads, applications and services' },
            { id: 'application-report-settings', title: 'Application Report Settings', description: 'Configure role-based view levels for the application count report' },
            { id: 'report-schedule-settings', title: 'Report Schedule Settings', description: 'Schedule daily, weekly, monthly and yearly report deliveries to selected roles' },
        ],
    },
    {
        id: 'communication-integration',
        title: 'Communication & Integration',
        icon: MessageSquare,
        items: [
            { id: 'whatsapp-partner-licenses', title: 'Whatsapp Partner Licenses', description: 'Manage WhatsApp Business API licenses and integrations', isNew: true },
            { id: 'android-telephony-licenses', title: 'Android Telephony Licenses', description: 'Assign and manage Android Telephony licenses', isNew: true },
            { id: 'whatsapp-telephony-licenses', title: 'WhatsApp Telephony Licenses', description: 'Assign and manage WhatsApp Telephony licenses', isNew: true },
            { id: 'meta-conversions', title: 'Meta Conversions', description: 'Map lead stages to Meta conversion events and manage the active WhatsApp dataset', isNew: true },
            { id: 'unsubscribe-reasons', title: 'Unsubscribe Reasons', description: 'Define reason categories for email and communication opt-outs' },
            { id: 'assign-email-inboxes', title: 'Assign Email Inboxes', description: 'Assign inboxes for incoming lead and communication workflows' },
            { id: 'update-modules', title: 'Update Modules', description: 'Manage system module updates and feature deployment schedules' },
            { id: 'upload-banner', title: 'Upload Banner', description: 'Manage and upload promotional banners for website and application displays' },
        ],
    },
    {
        id: 'system-configuration',
        title: 'System Configuration',
        icon: Settings,
        items: [
            { id: 'holidays', title: 'Holidays', description: 'Set up public holidays and business closure dates for scheduling' },
            { id: 'holidays-type', title: 'Holidays Type', description: 'Categorize holidays (public, company-specific, regional, observances)' },
            { id: 'stage-settings', title: 'Stage Settings', description: 'Configure the max and warning time a lead may spend in each stage before it is flagged', isNew: true },
            { id: 'merge-tags', title: 'Merge Tags', description: 'Consolidate duplicate tags and manage tag hierarchies' },
            { id: 'stage-actions', title: 'Stage Actions', description: 'Manage stage actions for your timeline stages' },
        ],
    },
];