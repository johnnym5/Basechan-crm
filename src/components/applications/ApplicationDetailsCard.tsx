"use client";

import {
  Archive,
  Bot,
  CalendarClock,
  ChevronRight,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  MessageCircle,
  MoreHorizontal,
  NotebookPen,
  Phone,
  ShieldAlert,
  Trash2,
  UserRoundCog,
  UsersRound,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { Suspense } from "react";
import { TimelineFeed, type FeedItem } from "@/components/students/profile/timeline/TimelineFeed";
import { cn, formatDateSafe } from "@/lib/utils";
import { ApplicationTags } from "./ApplicationTags";
import { MaterialLoadingState } from "@/components/ui/data-state-wrapper";
import type { ApplicationDashboardRecord } from "./types";

const DocumentChecklistTab = React.lazy(() => import("./DocumentChecklistTab").then(m => ({ default: m.DocumentChecklistTab })));
const TimelineTab = React.lazy(() => import("./tabs/TimelineTab").then(m => ({ default: m.TimelineTab })));
const AssignedStaffTab = React.lazy(() => import("./tabs/AssignedStaffTab").then(m => ({ default: m.AssignedStaffTab })));
const ProgramsAndNotesTab = React.lazy(() => import("./tabs/ProgramsAndNotesTab").then(m => ({ default: m.ProgramsAndNotesTab })));
const RemindersAndPaymentsTab = React.lazy(() => import("./tabs/RemindersAndPaymentsTab").then(m => ({ default: m.RemindersAndPaymentsTab })));
const CallLogsTab = React.lazy(() => import("./tabs/CallLogsTab").then(m => ({ default: m.CallLogsTab })));

interface ApplicationDetailsCardProps {
  record: ApplicationDashboardRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const detailTabs = [
  { id: "chat", label: "CHAT", icon: MessageCircle },
  { id: "timeline", label: "Timeline", icon: CalendarClock },
  { id: "staff", label: "Assigned Staff", icon: UserRoundCog },
  { id: "programs", label: "Programs", icon: GraduationCap },
  { id: "notes", label: "Notes & Reminders", icon: NotebookPen },
  { id: "payments", label: "Payments & Documents", icon: CreditCard },
  { id: "checklist", label: "Document Checklist", icon: ClipboardList },
  { id: "calls", label: "Call Logs & AI Call Logs", icon: Phone },
  { id: "actions", label: "View Actions", icon: MoreHorizontal },
];

function buildTimelineItems(record: ApplicationDashboardRecord): FeedItem[] {
  const createdAt = record.createdAt || Date.now();
  const day = 24 * 60 * 60 * 1000;

  return [
    {
      id: "created",
      title: "Application record created",
      description: `Estimated start and actual creation aligned on ${formatDateSafe(createdAt, "MMM d, yyyy")}.`,
      timestamp: createdAt,
      author: record.createdBy,
      type: "status",
    },
    {
      id: "review",
      title: "Review benchmark",
      description: `Estimated: ${formatDateSafe(createdAt + day * 3, "MMM d")} | Actual: ${record.stage === "Started & Submitted For Options" ? "Pending" : formatDateSafe(record.updatedAt, "MMM d")}.`,
      timestamp: createdAt + day * 3,
      author: "Processing Team",
      type: "document",
    },
    {
      id: "next",
      title: "Next milestone",
      description: `${record.stage} is the current benchmark. Officer should confirm missing documents and next fee/document action.`,
      timestamp: record.updatedAt || createdAt + day * 7,
      author: record.agentName,
      type: record.flagged ? "system" : "status",
    },
  ];
}

function InfoPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function ApplicationDetailsCard({
  record,
  open,
  onOpenChange,
}: ApplicationDetailsCardProps) {
  if (!record) return null;

  const timelineItems = buildTimelineItems(record);

  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="full" className="max-h-[92vh] max-w-[1180px]">
        <MaterialPopUpCardHeader className="bg-[#F7F2FA] pr-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-[22px] bg-[#EADDFF] text-[#4F378B]">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <MaterialPopUpCardTitle>{record.studentName}</MaterialPopUpCardTitle>
                <MaterialPopUpCardDescription>
                  {record.institution} / {record.program}
                </MaterialPopUpCardDescription>
                
                <div className="mt-3">
                  <ApplicationTags recordId={record.id} />
                </div>
                
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge className="rounded-full border-0 bg-[#EADDFF] px-3 py-1 text-[#4F378B]">
                    {record.businessModel}
                  </Badge>
                  <Badge
                    className={cn(
                      "rounded-full border-0 px-3 py-1",
                      record.flagged
                        ? "bg-[#F9DEDC] text-[#B3261E]"
                        : "bg-[#DDEEDC] text-[#2D6A3E]"
                    )}
                  >
                    {record.stage}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid gap-2 rounded-[24px] bg-white/70 p-4 text-sm ring-1 ring-[#E7E0EC] sm:grid-cols-2 lg:w-[420px]">
              <span className="text-slate-500">Vendor</span>
              <span className="font-semibold text-slate-950">{record.vendor}</span>
              <span className="text-slate-500">Agent</span>
              <span className="font-semibold text-slate-950">{record.agentName}</span>
              <span className="text-slate-500">Created</span>
              <span className="font-semibold text-slate-950">
                {formatDateSafe(record.createdAt, "MMM d, yyyy")}
              </span>
            </div>
          </div>
        </MaterialPopUpCardHeader>

        <MaterialPopUpCardBody className="max-h-[68vh] bg-[#FFFBFE] p-4 sm:p-6">
          <Tabs defaultValue="chat" className="space-y-5">
            <div className="overflow-x-auto rounded-full bg-[#FFFBFE] p-1 border-b border-[#E7E0EC] pb-2">
              <TabsList className="h-auto min-w-max gap-2 rounded-full bg-transparent p-0">
                {detailTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="h-10 rounded-full px-5 text-sm font-semibold text-slate-600 transition-all data-[state=active]:bg-[#EADDFF] data-[state=active]:text-[#4F378B] data-[state=active]:shadow-none hover:bg-slate-100"
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {tab.label}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>

            <TabsContent value="chat" className="mt-0">
              <InfoPanel
                title="CHAT"
                description="Real-time application communication shell for student, agent, and processing team messages."
              >
                <div className="space-y-3">
                  <div className="max-w-[80%] rounded-[24px] bg-[#EADDFF] p-4 text-sm text-[#21005D]">
                    Missing SOP was requested from the student. Waiting for upload confirmation.
                  </div>
                  <div className="ml-auto max-w-[80%] rounded-[24px] bg-[#DDEEDC] p-4 text-sm text-[#1B3F25]">
                    Agent notified. Follow-up reminder scheduled for tomorrow morning.
                  </div>
                </div>
              </InfoPanel>
            </TabsContent>

            <TabsContent value="timeline" className="mt-0">
              <Suspense fallback={<MaterialLoadingState message="Loading timeline..." />}>
                <TimelineTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="staff" className="mt-0">
              <Suspense fallback={<MaterialLoadingState message="Loading staff..." />}>
                <AssignedStaffTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="programs" className="mt-0">
              <Suspense fallback={<MaterialLoadingState message="Loading programs..." />}>
                <ProgramsAndNotesTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="notes" className="mt-0">
              <Suspense fallback={<MaterialLoadingState message="Loading notes..." />}>
                <ProgramsAndNotesTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="payments" className="mt-0">
              <Suspense fallback={<MaterialLoadingState message="Loading payments..." />}>
                <RemindersAndPaymentsTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="checklist" className="mt-0">
              <Suspense fallback={<MaterialLoadingState message="Loading checklist..." />}>
                <DocumentChecklistTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="calls" className="mt-0">
              <Suspense fallback={<MaterialLoadingState message="Loading calls..." />}>
                <CallLogsTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="actions" className="mt-0">
              <InfoPanel
                title="View Actions"
                description="Secondary application controls. These are shell actions for v1."
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Escalate", icon: ShieldAlert, className: "bg-[#F8E6B8] text-[#725B00]" },
                    { label: "Archive", icon: Archive, className: "bg-slate-100 text-slate-700" },
                    { label: "Delete", icon: Trash2, className: "bg-[#F9DEDC] text-[#B3261E]" },
                    { label: "Deep-link", icon: ExternalLink, className: "bg-[#EADDFF] text-[#4F378B]" },
                  ].map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.label}
                        type="button"
                        variant="ghost"
                        className={cn("h-14 justify-between rounded-full px-5", action.className)}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {action.label}
                        </span>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    );
                  })}
                </div>
              </InfoPanel>
            </TabsContent>
          </Tabs>
        </MaterialPopUpCardBody>

        <MaterialPopUpCardFooter className="bg-[#FFFBFE]">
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
