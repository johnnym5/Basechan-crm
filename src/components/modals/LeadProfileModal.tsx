"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Clock,
  Users,
  Bell,
  FileText,
  GraduationCap,
  CreditCard,
  MessageSquare,
  Folder,
  PhoneCall,
  History,
  Briefcase,
  Shield,
  Send,
  X,
  Check,
  AtSign,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  StudentInfoTab,
  AdmissionsProfileTab,
  TimelineTab,
  AssignedStaffTab,
  ReminderTab,
  NotesTab,
  ShortlistedCoursesTab,
  PaymentsTab,
  CounsellingTab,
  DocumentsTab,
  PhoneCallRecordsTab,
  ReEnquiriesTab,
  OtherServicesTab,
  ActivityLogTab,
  InteractionLogsTab,
} from "./LeadProfileTabs";

export interface Lead {
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  birthday?: string;
  gender?: string;
  country?: string;
  city?: string;
  highestEducation?: string;
  areaOfInterest?: string;
  testScore?: string;
  destinationCountry?: string;
  source?: string;
  leadSource?: string;
  comments?: string;
  additionalComments?: string;
  createdAt?: string | number;
  updatedAt?: string | number;
  createdBy?: string;
  createdByName?: string;
  status?: string;
  assignedAgentId?: string;
  assigned_staff_id?: string;
  assignedStaff?: { id?: string; uid?: string; name?: string; fullName?: string };
  [key: string]: any;
}

export interface LeadProfileModalProps {
  isOpen?: boolean;
  open?: boolean;
  onClose?: () => void;
  onOpenChange?: (open: boolean) => void;
  lead: Lead;
  onSave?: (updatedLead: Lead) => Promise<void> | void;
}

const TABS = [
  { id: "info", label: "Profile Details", icon: User },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "staff", label: "Assigned Staff", icon: Users },
  { id: "reminders", label: "Reminder", icon: Bell },
  { id: "notes", label: "Notes", icon: FileText },
  { id: "courses", label: "Shortlisted Courses", icon: GraduationCap },
  { id: "counselling", label: "Counselling", icon: MessageSquare },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "documents", label: "Documents", icon: Folder },
  { id: "interactions", label: "Messages", icon: Send },
  { id: "calls", label: "Phone Call Records", icon: PhoneCall },
  { id: "activity", label: "Activity Logs", icon: Shield },
  { id: "reenquiries", label: "Re-Enquiries", icon: History },
  { id: "services", label: "Other Services", icon: Briefcase },
  { id: "admissions", label: "Applications", icon: GraduationCap },
];

export function LeadProfileModal({
  isOpen = true,
  open,
  onClose,
  onOpenChange,
  lead,
  onSave,
}: LeadProfileModalProps) {
  const showModal = open !== undefined ? open : isOpen;
  const handleClose = () => {
    if (onClose) onClose();
    if (onOpenChange) onOpenChange(false);
  };

  const [activeTab, setActiveTab] = useState("info");
  const [currentLead, setCurrentLead] = useState<Lead>(lead);

  useEffect(() => {
    setCurrentLead(lead);
    setActiveTab("info");
  }, [lead]);

  if (!lead) return null;

  const fullName = currentLead.name || `${currentLead.firstName || ""} ${currentLead.lastName || ""}`.trim() || "Lead Profile";
  const initials = fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "L";
  const studentId = currentLead.referenceId || `LD-${currentLead.id?.slice(0, 5).toUpperCase()}`;

  const handleUpdate = async (updatedData: Partial<Lead>) => {
    if (!currentLead.id) throw new Error("A saved lead is required to update this profile.");
    const updated = { ...currentLead, ...updatedData };
    await onSave?.(updated);
    setCurrentLead(updated);
  };

  return (
    <Dialog open={showModal} onOpenChange={val => !val && handleClose()}>
      <DialogContent className="!left-auto !right-0 !top-0 !translate-x-0 !translate-y-0 flex h-[100dvh] w-screen max-w-none gap-0 overflow-hidden rounded-none border-l border-border/70 bg-white p-0 shadow-2xl backdrop-blur-none sm:!left-auto sm:!top-0 sm:!translate-x-0 sm:!translate-y-0 lg:w-[min(1240px,78vw)]">
        <DialogTitle className="sr-only">{fullName} Student Profile</DialogTitle>

        <aside className="hidden w-[288px] shrink-0 flex-col border-r border-border bg-[#f1f3f5] lg:flex">
          <div className="flex-1 overflow-y-auto px-3 py-3">
            <nav aria-label="Student profile sections" className="space-y-1">
              {TABS.map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return <button key={tab.id} onClick={() => setActiveTab(tab.id)} aria-current={isActive ? "page" : undefined} className={cn("flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition-colors", isActive ? "bg-[#203d8f] text-white" : "text-slate-800 hover:bg-slate-200")}><TabIcon className="size-[18px] shrink-0" /><span className="truncate">{tab.label}</span></button>;
              })}
            </nav>
          </div>
          <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">Student ID: {studentId}</div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
          <header className="flex min-h-[82px] items-center gap-3 border-b border-slate-200 px-4 py-3 pr-12 sm:px-6">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#e2e9f6] text-sm font-semibold text-slate-500">{initials}</div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h2 className="truncate text-base font-semibold text-slate-900">{fullName}</h2>
                {currentLead.isHot && <Badge className="rounded-full bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-50"><span className="mr-1">🔥</span>Hot</Badge>}
                {currentLead.status && <Badge variant="outline" className="rounded-full border-blue-200 bg-blue-50 text-blue-700">{currentLead.status}</Badge>}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                <span>Stu. ID: {studentId}</span>
                {currentLead.email && <span className="inline-flex min-w-0 items-center gap-1.5"><AtSign className="size-3.5 shrink-0" /><span className="truncate">{currentLead.email}</span></span>}
                {(currentLead.phone || currentLead.mobile) && <span className="inline-flex items-center gap-1.5"><PhoneCall className="size-3.5" />{currentLead.phone || currentLead.mobile}</span>}
              </div>
            </div>
          </header>

          <div className="border-b border-slate-200 bg-white px-3 py-2 lg:hidden">
            <nav aria-label="Student profile sections" className="flex gap-1 overflow-x-auto">
              {TABS.map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return <button key={tab.id} onClick={() => setActiveTab(tab.id)} aria-current={isActive ? "page" : undefined} aria-label={tab.label} title={tab.label} className={cn("flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium", isActive ? "bg-[#203d8f] text-white" : "text-slate-700 hover:bg-slate-100")}><TabIcon className="size-4" /><span>{tab.label}</span></button>;
              })}
            </nav>
          </div>

          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                className="h-full"
              >
                {activeTab === "info" && <StudentInfoTab lead={currentLead} onUpdate={handleUpdate} />}
                {activeTab === "admissions" && <AdmissionsProfileTab studentId={currentLead.id} isConverted={currentLead.isConverted === true || currentLead.status === "Converted"} />}
                {activeTab === "timeline" && <TimelineTab lead={currentLead} />}
                {activeTab === "staff" && <AssignedStaffTab lead={currentLead} onUpdate={handleUpdate} />}
                {activeTab === "reminders" && <ReminderTab leadId={currentLead.id} />}
                {activeTab === "notes" && <NotesTab leadId={currentLead.id} />}
                {activeTab === "courses" && <ShortlistedCoursesTab leadId={currentLead.id} />}
                {activeTab === "payments" && <PaymentsTab leadId={currentLead.id} />}
                {activeTab === "counselling" && <CounsellingTab leadId={currentLead.id} />}
                {activeTab === "documents" && <DocumentsTab leadId={currentLead.id} />}
                {activeTab === "calls" && <PhoneCallRecordsTab leadId={currentLead.id} />}
                {activeTab === "reenquiries" && <ReEnquiriesTab leadId={currentLead.id} />}
                {activeTab === "services" && <OtherServicesTab leadId={currentLead.id} />}
                {activeTab === "activity" && <ActivityLogTab lead={currentLead} />}
                {activeTab === "interactions" && <InteractionLogsTab leadId={currentLead.id} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
