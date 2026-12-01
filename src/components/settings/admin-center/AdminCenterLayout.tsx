"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  ChevronRight,
  FileCheck2,
  Handshake,
  Landmark,
  LayoutDashboard,
  MessageCircle,
  Settings2,
  SlidersHorizontal,
  Tag,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MaterialPopUpCard,
  MaterialPopUpCardBody,
  MaterialPopUpCardContent,
  MaterialPopUpCardDescription,
  MaterialPopUpCardFooter,
  MaterialPopUpCardHeader,
  MaterialPopUpCardTitle,
} from "@/components/ui/material-pop-up-card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { FinancialSettingsView } from "./FinancialSettingsView";
import { ManageBankAccountsDialog } from "./ManageBankAccountsDialog";
import { UserManagementModal } from "@/components/settings/UserManagementModal";
import { PartnerAgentWhitelistDialog } from "@/components/settings/PartnerAgentWhitelistDialog";
import { useUIStore } from "@/store/useUIStore";

export type AdminSettingGroupId =
  | "leads-customer-management"
  | "sales-deals"
  | "document-file-management"
  | "financial-payments"
  | "team-agent-management"
  | "dashboard-report-settings"
  | "communication-integration"
  | "system-configuration";

export interface AdminSettingItem {
  id: string;
  label: string;
  description: string;
  tone: "primary" | "success" | "warning" | "neutral";
}

export interface AdminSettingGroup {
  id: AdminSettingGroupId;
  title: string;
  description: string;
  icon: LucideIcon;
  items: AdminSettingItem[];
  surfaceClassName: string;
  iconClassName: string;
}

const makeItem = (
  label: string,
  description: string,
  tone: AdminSettingItem["tone"] = "neutral"
): AdminSettingItem => ({
  id: label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  label,
  description,
  tone,
});

export const adminSettingGroups: AdminSettingGroup[] = [
  {
    id: "leads-customer-management",
    title: "Leads & Customer Management",
    description: "Control intake quality, lead states, tags, testimonials, and customer-facing content.",
    icon: UsersRound,
    surfaceClassName: "bg-[#F7F2FA]",
    iconClassName: "bg-[#EADDFF] text-[#4F378B]",
    items: [
      makeItem("Lead Source", "Define where enquiries originate.", "primary"),
      makeItem("Lead Medium", "Track acquisition channels and campaign media."),
      makeItem("Lead Stages", "Configure the recruitment pipeline stages.", "primary"),
      makeItem("Subjects", "Maintain subject and interest taxonomies."),
      makeItem("Manage Sub Status", "Create granular lead status markers."),
      makeItem("Application Status", "Manage application lifecycle states."),
      makeItem("Application Reasons", "Standardize application outcome reasons."),
      makeItem("Application Stage Reasons", "Capture stage-specific reason codes."),
      makeItem("Lead CSV Fields", "Map import/export fields for lead files."),
      makeItem("Archived Lead", "Review archived lead configuration.", "warning"),
      makeItem("Manage Tags", "Create reusable CRM tags.", "success"),
      makeItem("Testimonials", "Manage student testimonial content."),
      makeItem("Banner Articles", "Configure promotional banner articles."),
      makeItem("Client Services", "Manage services visible to clients."),
      makeItem("Lead Health Settings", "Tune health scoring thresholds.", "warning"),
      makeItem("Lead Interaction Score Settings", "Weight calls, notes, messages, and follow-ups.", "warning"),
    ],
  },
  {
    id: "sales-deals",
    title: "Sales & Deals",
    description: "Manage commercial deal records, agreement templates, and deal classifications.",
    icon: Handshake,
    surfaceClassName: "bg-[#EFF5EF]",
    iconClassName: "bg-[#DDEEDC] text-[#2D6A3E]",
    items: [
      makeItem("Deals", "Configure deal records and stages.", "success"),
      makeItem("Deal Type", "Maintain deal categories and classifications."),
      makeItem("Agreements", "Manage agreement templates and acceptance terms."),
    ],
  },
  {
    id: "document-file-management",
    title: "Document & File Management",
    description: "Standardize document types, checklists, roles, and archived file governance.",
    icon: FileCheck2,
    surfaceClassName: "bg-[#F3F7FB]",
    iconClassName: "bg-[#DCEBF9] text-[#245A84]",
    items: [
      makeItem("Document Types", "Define accepted file categories.", "primary"),
      makeItem("Document Roles", "Assign document visibility and ownership roles."),
      makeItem("Document Checklist", "Default checklist for student documents.", "primary"),
      makeItem("Lead Checklist", "Checklist applied during lead handling."),
      makeItem("Program Checklist", "Program-specific document requirements."),
      makeItem("Services Document Checklist", "Service workflow document requirements."),
      makeItem("Scholarship Checklist", "Scholarship document requirements."),
      makeItem("Archived Documents", "Manage retention and archive rules.", "warning"),
    ],
  },
  {
    id: "financial-payments",
    title: "Financial & Payments",
    description: "Configure accounts, tax rules, vouchers, invoice reasons, and commercial controls.",
    icon: Landmark,
    surfaceClassName: "bg-[#FFF8E6]",
    iconClassName: "bg-[#F8E6B8] text-[#725B00]",
    items: [
      makeItem("Bank Accounts", "Manage settlement accounts and payout defaults.", "success"),
      makeItem("Payment Types", "Define payment methods accepted by the CRM."),
      makeItem("Invoice Reasons", "Standardize invoice reason codes."),
      makeItem("Taxes", "Configure tax labels and rates.", "warning"),
      makeItem("Budget", "Maintain budget buckets and controls."),
      makeItem("Discounts", "Create discount rules and eligibility."),
      makeItem("Vouchers", "Manage voucher codes and redemptions.", "primary"),
      makeItem("Voucher Type", "Classify vouchers by purpose."),
      makeItem("Update Categories", "Control finance update categories."),
    ],
  },
  {
    id: "team-agent-management",
    title: "Team & Agent Management",
    description: "Configure agent import fields, user roles, system permissions, and staff administration.",
    icon: Tag,
    surfaceClassName: "bg-[#F4F2FF]",
    iconClassName: "bg-[#E8DEFF] text-[#5B47A5]",
    items: [
      makeItem("Users & Agents", "Manage system access, agent profiles, roles, and active statuses.", "primary"),
      makeItem("Partner Agent Whitelist", "Allow specific external-agency emails to join as partner agents.", "success"),
      makeItem("Agent CSV Fields", "Map agent import and export spreadsheet fields.", "neutral"),
    ],
  },
  {
    id: "dashboard-report-settings",
    title: "Dashboard And Report Settings",
    description: "Tune dashboards, red flags, report views, and scheduled reporting.",
    icon: LayoutDashboard,
    surfaceClassName: "bg-[#EEF6F7]",
    iconClassName: "bg-[#D7EEF0] text-[#006A6A]",
    items: [
      makeItem("Agent Dashboard Settings", "Choose dashboard modules and KPIs.", "primary"),
      makeItem("Red Flag Settings", "Configure warning thresholds and alert markers.", "warning"),
      makeItem("Application Report Settings", "Manage application report columns and grouping."),
      makeItem("Report Schedule Settings", "Set report delivery cadence and recipients."),
    ],
  },
  {
    id: "communication-integration",
    title: "Communication & Integration",
    description: "Manage messaging licenses, inbox assignments, modules, unsubscribe reasons, and banners.",
    icon: MessageCircle,
    surfaceClassName: "bg-[#F1F8F4]",
    iconClassName: "bg-[#D9F0E3] text-[#1D6B45]",
    items: [
      makeItem("Whatsapp Partner Licenses", "Track WhatsApp partner license allocation.", "success"),
      makeItem("Android Telephony Licenses", "Manage Android calling license slots."),
      makeItem("WhatsApp Telephony Licenses", "Manage WhatsApp calling license slots."),
      makeItem("Unsubscribe Reasons", "Maintain opt-out reason choices.", "warning"),
      makeItem("Assign Email Inboxes", "Map shared inboxes to users and teams.", "primary"),
      makeItem("Update Modules", "Toggle communication modules and integrations."),
      makeItem("Upload Banner", "Manage communication banner imagery."),
    ],
  },
  {
    id: "system-configuration",
    title: "System Configuration",
    description: "Control holidays, merge tags, stage automations, and global operating rules.",
    icon: Settings2,
    surfaceClassName: "bg-[#F8F3F0]",
    iconClassName: "bg-[#F1DED6] text-[#7A4A34]",
    items: [
      makeItem("Holidays", "Maintain business holiday dates.", "warning"),
      makeItem("Holidays Type", "Classify holidays by operating impact."),
      makeItem("Merge Tags", "Manage reusable template merge fields.", "primary"),
      makeItem("Stage Actions", "Configure automation triggered by stage changes.", "success"),
    ],
  },
];

const toneClassNames: Record<AdminSettingItem["tone"], string> = {
  primary: "bg-[#EADDFF] text-[#4F378B]",
  success: "bg-[#DDEEDC] text-[#2D6A3E]",
  warning: "bg-[#F8E6B8] text-[#725B00]",
  neutral: "bg-slate-100 text-slate-600",
};

interface SettingActionDialogProps {
  item: AdminSettingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function SettingActionDialog({ item, open, onOpenChange }: SettingActionDialogProps) {
  const { toast } = useToast();

  const handleAction = (action: string) => {
    toast({
      title: `${action} ${item?.label}`,
      description: `Action initiated for ${item?.label}. This is a placeholder for the actual setting configuration.`,
    });
    onOpenChange(false);
  };

  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="md">
        <MaterialPopUpCardHeader>
          <MaterialPopUpCardTitle>{item?.label ?? "Manage Setting"}</MaterialPopUpCardTitle>
          <MaterialPopUpCardDescription>
            Configure this setting from a focused pop-up card without leaving Admin Center.
          </MaterialPopUpCardDescription>
        </MaterialPopUpCardHeader>

        <MaterialPopUpCardBody>
          <div className="rounded-[24px] bg-white p-5 ring-1 ring-slate-200/70">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#EADDFF] text-[#4F378B]">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <p className="text-sm leading-6 text-slate-600">{item?.description}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {["Add", "Edit", "Manage"].map((action) => (
                <Button
                  key={action}
                  type="button"
                  variant="outline"
                  onClick={() => handleAction(action)}
                  className="h-11 rounded-full border-slate-200 bg-slate-50 text-slate-700 hover:bg-[#EADDFF]"
                >
                  {action}
                </Button>
              ))}
            </div>
          </div>
        </MaterialPopUpCardBody>

        <MaterialPopUpCardFooter>
          <Button
            type="button"
            variant="ghost"
            className="rounded-full"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </MaterialPopUpCardFooter>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}

interface GenericSettingsGroupViewProps {
  group: AdminSettingGroup;
  onManageItem: (item: AdminSettingItem) => void;
}

function GenericSettingsGroupView({ group, onManageItem }: GenericSettingsGroupViewProps) {
  const GroupIcon = group.icon;

  return (
    <div className={cn("rounded-[32px] p-4 sm:p-6", group.surfaceClassName)}>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className={cn("flex h-14 w-14 items-center justify-center rounded-[22px]", group.iconClassName)}>
            <GroupIcon className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{group.title}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">{group.description}</p>
          </div>
        </div>
        <Badge className="w-fit rounded-full border-0 bg-white px-3 py-1 text-slate-600">
          {group.items.length} settings
        </Badge>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        {group.items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onManageItem(item)}
            className="group flex min-h-[112px] items-center gap-4 rounded-[28px] bg-white p-4 text-left ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:bg-slate-50 hover:ring-slate-300"
          >
            <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full", toneClassNames[item.tone])}>
              <Archive className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900">{item.label}</h3>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5" />
              </div>
              <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">{item.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function AdminCenterLayout() {
  const [activeGroupId, setActiveGroupId] = useState<AdminSettingGroupId>("leads-customer-management");
  const [selectedItem, setSelectedItem] = useState<AdminSettingItem | null>(null);
  const [isSettingDialogOpen, setIsSettingDialogOpen] = useState(false);
  const [isBankDialogOpen, setIsBankDialogOpen] = useState(false);
  const [isUserMgmtOpen, setIsUserMgmtOpen] = useState(false);
  const [isPartnerWhitelistOpen, setIsPartnerWhitelistOpen] = useState(false);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTone, setSelectedTone] = useState<string>("all");

  const totalSettings = adminSettingGroups.reduce((count, group) => count + group.items.length, 0);

  // Filter items in group based on search and tone filter
  const filterGroupItems = (items: AdminSettingItem[]) => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery.trim() ||
        item.label.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase().trim());

      const matchesTone = selectedTone === "all" || item.tone === selectedTone;

      return matchesSearch && matchesTone;
    });
  };

  const activeGroup = useMemo(
    () => adminSettingGroups.find((group) => group.id === activeGroupId) ?? adminSettingGroups[0],
    [activeGroupId]
  );

  // Compute filtered items for active group
  const activeGroupFilteredItems = useMemo(
    () => filterGroupItems(activeGroup.items),
    [activeGroup, searchQuery, selectedTone]
  );

  // Compute filtered items across ALL groups when searching/filtering
  const allFilteredResults = useMemo(() => {
    if (!searchQuery.trim() && selectedTone === "all") return null;

    return adminSettingGroups.flatMap((group) => {
      const matching = filterGroupItems(group.items);
      return matching.map((item) => ({ item, group }));
    });
  }, [searchQuery, selectedTone]);

  const handleManageItem = (item: AdminSettingItem) => {
    if (item.id === "bank-accounts") {
      setIsBankDialogOpen(true);
      return;
    }

    if (item.id === "users-and-agents") {
      setIsUserMgmtOpen(true);
      return;
    }

    if (item.id === "partner-agent-whitelist") {
      setIsPartnerWhitelistOpen(true);
      return;
    }

    // List of setting IDs handled by StandardSettingModal
    const standardSettingIds = [
      "lead-source",
      "lead-medium",
      "lead-stages",
      "subjects",
      "manage-sub-status",
      "application-status",
      "application-reasons",
      "application-stage-reasons",
      "lead-csv-fields",
      "archived-lead",
      "manage-tags",
      "testimonials",
      "banner-articles",
      "client-services",
      "lead-health-settings",
      "lead-interaction-score-settings",
      "deals",
      "deal-type",
      "agreements",
      "document-types",
      "document-roles",
      "document-checklist",
      "lead-checklist",
      "program-checklist",
      "services-document-checklist",
      "scholarship-checklist",
      "archived-documents",
      "payment-types",
      "invoice-reasons",
      "taxes",
      "budget",
      "discounts",
      "vouchers",
      "voucher-type",
      "update-categories",
      "agent-csv-fields",
      "agent-dashboard-settings",
      "red-flag-settings",
      "application-report-settings",
      "report-schedule-settings",
      "whatsapp-partner-licenses",
      "android-telephony-licenses",
      "whatsapp-telephony-licenses",
      "unsubscribe-reasons",
      "assign-email-inboxes",
      "update-modules",
      "upload-banner",
      "holidays",
      "holidays-type",
      "merge-tags",
      "stage-actions",
    ];

    if (standardSettingIds.includes(item.id)) {
      useUIStore.getState().openModal("standard-setting", {
        settingId: item.id,
        settingTitle: item.label,
        item,
      });
      return;
    }

    setSelectedItem(item);
    setIsSettingDialogOpen(true);
  };

  const activeGroupModified: AdminSettingGroup = useMemo(
    () => ({
      ...activeGroup,
      items: activeGroupFilteredItems,
    }),
    [activeGroup, activeGroupFilteredItems]
  );

  return (
    <div className="min-h-screen bg-[#F7F2FA] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="rounded-[32px] bg-[#FFFBFE] p-5 ring-1 ring-[#E7E0EC] sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#EADDFF] px-4 py-2 text-xs font-semibold text-[#4F378B]">
                <Settings2 className="h-4 w-4" />
                Settings & Admin Center
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Configure Basechan CRM
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                A Material You control center for operational lists, financial rules,
                communication licenses, dashboards, and global system configuration.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-[24px] bg-[#F7F2FA] px-4 py-3">
                <p className="text-xs font-medium text-slate-500">Groups</p>
                <p className="text-2xl font-semibold text-slate-950">{adminSettingGroups.length}</p>
              </div>
              <div className="rounded-[24px] bg-[#EFF5EF] px-4 py-3">
                <p className="text-xs font-medium text-slate-500">Total Settings</p>
                <p className="text-2xl font-semibold text-slate-950">{totalSettings}</p>
              </div>
              <div className="col-span-2 rounded-[24px] bg-[#FFF8E6] px-4 py-3 sm:col-span-1">
                <p className="text-xs font-medium text-slate-500">Mode</p>
                <p className="text-sm font-semibold text-slate-950">Pop-up cards</p>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-6 flex flex-col gap-3 rounded-[24px] bg-[#F7F2FA] p-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search settings by title or description..."
                className="w-full rounded-full border-0 bg-white py-2.5 pl-10 pr-10 text-sm ring-1 ring-slate-200/80 transition placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F378B]"
              />
              <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap pl-1">Filter by Tone:</span>
              <select
                value={selectedTone}
                onChange={(e) => setSelectedTone(e.target.value)}
                className="rounded-full border-0 bg-white py-2.5 px-4 text-xs font-medium text-slate-700 ring-1 ring-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#4F378B]"
              >
                <option value="all">All Tones</option>
                <option value="primary">Primary (Core)</option>
                <option value="success">Success (Financial/Active)</option>
                <option value="warning">Warning (Rules/Alerts)</option>
                <option value="neutral">Neutral (Standard)</option>
              </select>

              {(searchQuery || selectedTone !== "all") && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedTone("all");
                  }}
                  className="h-9 rounded-full px-3 text-xs text-slate-600 hover:bg-slate-200/60"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[32px] bg-[#FFFBFE] p-3 ring-1 ring-[#E7E0EC] lg:sticky lg:top-6">
            <div className="mb-2 flex items-center justify-between px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Configuration groups
              </p>
              {(searchQuery || selectedTone !== "all") && (
                <Badge variant="outline" className="text-[10px] text-[#4F378B]">
                  Filtered Mode
                </Badge>
              )}
            </div>
            <div className="space-y-2">
              {adminSettingGroups.map((group) => {
                const Icon = group.icon;
                const isActive = group.id === activeGroupId;
                const matchingCount = filterGroupItems(group.items).length;

                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setActiveGroupId(group.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[24px] p-3 text-left transition",
                      isActive ? "bg-[#EADDFF] text-[#21005D]" : "text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px]", isActive ? "bg-white/70" : group.iconClassName)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{group.title}</p>
                      <p className="text-xs text-slate-500">
                        {matchingCount} of {group.items.length} settings
                      </p>
                    </div>
                    <ChevronRight className={cn("h-4 w-4 shrink-0", isActive ? "text-[#4F378B]" : "text-slate-400")} />
                  </button>
                );
              })}
            </div>
          </aside>

          <main className="rounded-[36px] bg-[#FFFBFE] p-3 ring-1 ring-[#E7E0EC] sm:p-4">
            {allFilteredResults !== null ? (
              <div className="rounded-[32px] bg-[#F7F2FA] p-4 sm:p-6">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Search & Filter Results</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Showing matching settings across all configuration groups.
                    </p>
                  </div>
                  <Badge className="w-fit rounded-full border-0 bg-white px-3 py-1 text-[#4F378B]">
                    {allFilteredResults.length} matches found
                  </Badge>
                </div>

                {allFilteredResults.length === 0 ? (
                  <div className="rounded-[28px] bg-white p-8 text-center ring-1 ring-slate-200/70">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <SlidersHorizontal className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-slate-900">No settings found</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      No settings matched your query &quot;{searchQuery}&quot;. Try adjusting your keywords or clearing filters.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedTone("all");
                      }}
                      className="mt-4 rounded-full"
                    >
                      Clear search & filters
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-3 xl:grid-cols-2">
                    {allFilteredResults.map(({ item, group }) => (
                      <button
                        key={`${group.id}-${item.id}`}
                        type="button"
                        onClick={() => handleManageItem(item)}
                        className="group flex min-h-[112px] items-center gap-4 rounded-[28px] bg-white p-4 text-left ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:bg-slate-50 hover:ring-slate-300"
                      >
                        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full", toneClassNames[item.tone])}>
                          <Archive className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-semibold text-slate-900">{item.label}</span>
                            <Badge variant="outline" className="text-[10px] text-slate-500 shrink-0">
                              {group.title}
                            </Badge>
                          </div>
                          <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">{item.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : activeGroup.id === "financial-payments" ? (
              <FinancialSettingsView group={activeGroupModified} onManageItem={handleManageItem} />
            ) : (
              <GenericSettingsGroupView group={activeGroupModified} onManageItem={handleManageItem} />
            )}
          </main>
        </div>
      </div>

      <SettingActionDialog
        item={selectedItem}
        open={isSettingDialogOpen}
        onOpenChange={setIsSettingDialogOpen}
      />
      <ManageBankAccountsDialog
        open={isBankDialogOpen}
        onOpenChange={setIsBankDialogOpen}
      />
      <UserManagementModal
        open={isUserMgmtOpen}
        onOpenChange={setIsUserMgmtOpen}
      />
      <PartnerAgentWhitelistDialog
        open={isPartnerWhitelistOpen}
        onOpenChange={setIsPartnerWhitelistOpen}
      />
    </div>
  );
}
