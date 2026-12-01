"use client";

import {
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
  MaterialPopUpCardHeader,
  MaterialPopUpCardTitle,
} from "@/components/ui/material-pop-up-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { Suspense } from "react";
import { cn, formatDateSafe } from "@/lib/utils";
import { useMessages } from "@/hooks/useMessages";
import type { Application } from "@/lib/types";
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
  onEdit?: () => void;
  onEscalate?: () => void;
  onDelete?: () => void;
  canDelete?: boolean;
  onDeepLink?: () => void;
  onUpdateApplication?: (changes: Partial<Application>) => Promise<void>;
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

function ApplicationChatTab({ record }: { record: ApplicationDashboardRecord }) {
  const { messages, loading, refresh } = useMessages(record.studentId);
  return <InfoPanel title="Student messages" description="Conversation history linked to this student's portal. This view does not imply that an external email or WhatsApp was sent.">
    <div className="mb-3 flex justify-end"><Button variant="outline" size="sm" className="rounded-full" onClick={() => void refresh()}>Refresh</Button></div>
    {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading messages…</p> : messages.length === 0 ? <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No messages are recorded for this student.</p> : <div className="space-y-3">{messages.map((message) => <article key={message.id} className={cn("max-w-[88%] rounded-2xl p-4", message.senderRole === "student" ? "bg-blue-50" : "ml-auto bg-emerald-50")}>
      <div className="mb-2 flex flex-wrap justify-between gap-2 text-xs text-slate-500"><span className="font-medium text-slate-800">{message.senderName} · {message.channel}</span><time>{formatDateSafe(message.timestamp, "MMM d, yyyy h:mm a")}</time></div><p className="whitespace-pre-wrap text-sm text-slate-800">{message.text}</p><p className="mt-2 text-right text-[11px] text-slate-500">{message.status}</p>
    </article>)}</div>}
  </InfoPanel>;
}

export function ApplicationDetailsCard({
  record,
  open,
  onOpenChange,
  onEdit,
  onEscalate,
  onDelete,
  canDelete = false,
  onDeepLink,
  onUpdateApplication,
}: ApplicationDetailsCardProps) {
  if (!record) return null;

  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="full" className="!left-auto !right-0 !top-0 !translate-x-0 !translate-y-0 !h-[100dvh] !w-[min(950px,58vw)] max-sm:!w-screen !max-w-none !flex !flex-col !overflow-hidden !rounded-none border-l border-slate-200 bg-white">
        <MaterialPopUpCardHeader className="min-h-[82px] justify-center border-b border-slate-200 bg-white py-3 pr-16">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#e2e9f6] text-slate-500"><FileText className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><MaterialPopUpCardTitle className="truncate text-base">{record.studentName}</MaterialPopUpCardTitle><Badge className="rounded-full border-0 bg-[#e8f1ff] text-blue-700">● {record.stage}</Badge></div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600"><MaterialPopUpCardDescription>Application ID: {record.applicationId}</MaterialPopUpCardDescription><span>Student ID: {record.studentId.slice(0, 8)}</span>{record.studentEmail && <span className="truncate">{record.studentEmail}</span>}{record.studentPhone && <span>{record.studentPhone}</span>}</div>
            </div>
          </div>
        </MaterialPopUpCardHeader>

        <MaterialPopUpCardBody className="!flex !h-full !max-h-none min-h-0 flex-1 !p-0">
          <Tabs defaultValue="timeline" className="flex min-h-0 w-full">
            <div className="w-[220px] shrink-0 overflow-y-auto border-r border-slate-200 bg-[#f1f3f5] p-3 max-sm:hidden">
              <TabsList className="flex h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0">
                {detailTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="h-11 w-full justify-start rounded-md px-3 text-sm font-medium text-slate-800 data-[state=active]:bg-[#203d8f] data-[state=active]:text-white data-[state=active]:shadow-none"
                    >
                      <Icon className="mr-3 size-[18px] shrink-0" />
                      {tab.label}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-white p-4 sm:p-6">
              <TabsList className="mb-4 flex h-auto w-full gap-1 overflow-x-auto bg-transparent p-0 sm:hidden">
                {detailTabs.map((tab) => { const Icon = tab.icon; return <TabsTrigger key={tab.id} value={tab.id} aria-label={tab.label} className="h-10 shrink-0 rounded-md px-3 text-xs data-[state=active]:bg-[#203d8f] data-[state=active]:text-white"><Icon className="mr-2 size-4" />{tab.label}</TabsTrigger>; })}
              </TabsList>
            <TabsContent value="chat" className="mt-0">
              <ApplicationChatTab record={record} />
            </TabsContent>

            <TabsContent value="timeline" className="mt-0">
              <Suspense fallback={<MaterialLoadingState />}>
                <TimelineTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="staff" className="mt-0">
              <Suspense fallback={<MaterialLoadingState />}>
                <AssignedStaffTab record={record} onUpdateApplication={onUpdateApplication} />
              </Suspense>
            </TabsContent>

            <TabsContent value="programs" className="mt-0">
              <Suspense fallback={<MaterialLoadingState />}>
                <ProgramsAndNotesTab record={record} onUpdateApplication={onUpdateApplication} showProgram />
              </Suspense>
            </TabsContent>

            <TabsContent value="notes" className="mt-0">
              <Suspense fallback={<MaterialLoadingState />}>
                <ProgramsAndNotesTab record={record} onUpdateApplication={onUpdateApplication} showProgram={false} />
              </Suspense>
            </TabsContent>

            <TabsContent value="payments" className="mt-0">
              <Suspense fallback={<MaterialLoadingState />}>
                <RemindersAndPaymentsTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="checklist" className="mt-0">
              <Suspense fallback={<MaterialLoadingState />}>
                <DocumentChecklistTab record={record} />
              </Suspense>
            </TabsContent>

            <TabsContent value="calls" className="mt-0">
              <Suspense fallback={<MaterialLoadingState />}>
                <CallLogsTab record={record} onUpdateApplication={onUpdateApplication} />
              </Suspense>
            </TabsContent>

            <TabsContent value="actions" className="mt-0">
              <InfoPanel
                title="View Actions"
                description="Secondary application controls. These are shell actions for v1."
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Edit", icon: NotebookPen, className: "bg-[#E8EAF6] text-[#303F9F]", onClick: onEdit, disabled: !onEdit },
                    { label: record.flagged ? "Escalated" : "Escalate", icon: ShieldAlert, className: "bg-[#F8E6B8] text-[#725B00]", onClick: onEscalate, disabled: !onEscalate || record.flagged },
                    { label: "Archive", icon: MoreHorizontal, className: "bg-slate-100 text-slate-500", disabled: true },
                    { label: "Delete", icon: Trash2, className: "bg-[#F9DEDC] text-[#B3261E]", onClick: onDelete, disabled: !canDelete || !onDelete },
                    { label: "Copy link", icon: ExternalLink, className: "bg-[#EADDFF] text-[#4F378B]", onClick: onDeepLink, disabled: !onDeepLink },
                  ].map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.label}
                        type="button"
                        variant="ghost"
                        onClick={action.onClick}
                        disabled={action.disabled}
                        title={action.disabled ? "Unavailable" : action.label}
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
            </div>
          </Tabs>
        </MaterialPopUpCardBody>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}
