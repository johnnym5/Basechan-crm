"use client";

import React, { useState } from "react";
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
  createdAt?: string;
  status?: string;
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
  { id: "info", label: "Student Info", icon: User },
  { id: "admissions", label: "Admissions Profile", icon: GraduationCap },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "staff", label: "Assigned Staff", icon: Users },
  { id: "reminders", label: "Reminders", icon: Bell },
  { id: "notes", label: "Notes", icon: FileText },
  { id: "courses", label: "Shortlisted Courses", icon: GraduationCap },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "counselling", label: "Counselling", icon: MessageSquare },
  { id: "documents", label: "Documents", icon: Folder },
  { id: "calls", label: "Phone Records", icon: PhoneCall },
  { id: "reenquiries", label: "Re-enquiries", icon: History },
  { id: "services", label: "Other Services", icon: Briefcase },
  { id: "activity", label: "Activity Log", icon: Shield },
  { id: "interactions", label: "Interactions", icon: Send },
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

  if (!lead) return null;

  const fullName = currentLead.name || `${currentLead.firstName || ""} ${currentLead.lastName || ""}`.trim() || "Lead Profile";
  const initials = fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "L";

  const handleUpdate = (updatedData: Partial<Lead>) => {
    const updated = { ...currentLead, ...updatedData };
    setCurrentLead(updated);
    onSave?.(updated);
  };

  return (
    <Dialog open={showModal} onOpenChange={val => !val && handleClose()}>
      <DialogContent className="flex h-[95vh] w-[95vw] max-w-7xl rounded-[2.5rem] bg-muted/40 dark:bg-muted/10 p-3 overflow-hidden border-none shadow-2xl backdrop-blur-xl">
        <DialogTitle className="sr-only">{fullName} Master Profile</DialogTitle>

        {/* ── Left Sidebar Menu ── */}
        <div className="w-72 shrink-0 bg-background rounded-[2rem] p-3 shadow-sm border border-border/40 flex flex-col justify-between overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-border/50 flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-black flex items-center justify-center text-sm shadow-md shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-mono font-bold text-muted-foreground block">
                  #{currentLead.referenceId || `LD-${currentLead.id?.slice(0, 5).toUpperCase()}`}
                </span>
                <h2 className="text-base font-bold text-foreground truncate">{fullName}</h2>
                <p className="text-xs text-muted-foreground truncate">{currentLead.email || "No email"}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 mt-1">
              {currentLead.status && (
                <Badge variant="outline" className="text-[9px] rounded-full uppercase font-extrabold bg-primary/10 text-primary border-primary/20">
                  {currentLead.status}
                </Badge>
              )}

              {/* Staff Assignment Popover */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px] font-semibold text-muted-foreground hover:bg-muted rounded-full">
                    <User className="w-3 h-3 mr-1 text-primary" />
                    {currentLead.assignedStaff?.name || currentLead.assignedAgentId || "Assign Staff"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-48 p-2 rounded-2xl">
                  <div className="text-[10px] font-black uppercase text-muted-foreground px-2 py-1">Assign Agent</div>
                  {["Sarah Jenkins", "Michael Chang", "Alex Vance"].map((staffName) => (
                    <button
                      key={staffName}
                      onClick={() => handleUpdate({ assignedStaff: { id: staffName, name: staffName } })}
                      className="w-full text-left px-2 py-1.5 text-xs font-semibold rounded-xl hover:bg-muted transition-colors flex items-center justify-between"
                    >
                      <span>{staffName}</span>
                      {(currentLead.assignedStaff?.name === staffName || currentLead.assignedAgentId === staffName) && (
                        <Check className="w-3 h-3 text-primary" />
                      )}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* 14 Navigation Tabs (Pill shaped) */}
          <div className="flex-1 overflow-y-auto py-3 px-1 space-y-1.5 scrollbar-thin">
            {TABS.map(tab => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold transition-all text-left",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md scale-[1.02]"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <TabIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Footer close info */}
          <div className="p-3 border-t border-border/50 text-[10px] text-muted-foreground text-center font-medium">
            Basechan Master Lead Console
          </div>
        </div>

        {/* ── Right Content Area (Floating Card Format) ── */}
        <div className="flex-1 bg-background rounded-[2rem] ml-3 p-0 shadow-sm border border-border/40 overflow-hidden flex flex-col relative">
          {/* Tab Content Container */}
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
                {activeTab === "admissions" && <AdmissionsProfileTab />}
                {activeTab === "timeline" && <TimelineTab leadId={currentLead.id} />}
                {activeTab === "staff" && <AssignedStaffTab />}
                {activeTab === "reminders" && <ReminderTab />}
                {activeTab === "notes" && <NotesTab />}
                {activeTab === "courses" && <ShortlistedCoursesTab />}
                {activeTab === "payments" && <PaymentsTab />}
                {activeTab === "counselling" && <CounsellingTab />}
                {activeTab === "documents" && <DocumentsTab />}
                {activeTab === "calls" && <PhoneCallRecordsTab />}
                {activeTab === "reenquiries" && <ReEnquiriesTab />}
                {activeTab === "services" && <OtherServicesTab />}
                {activeTab === "activity" && <ActivityLogTab />}
                {activeTab === "interactions" && <InteractionLogsTab />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
