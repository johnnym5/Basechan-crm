"use client";

import { useState, type FormEvent } from "react";
import {
  Activity, BookOpen, BriefcaseBusiness, CalendarClock, ClipboardList,
  FileText, Fingerprint, GraduationCap, History, MessageSquare, Phone, QrCode, Shield,
  UserRound, Users, Wallet,
} from "lucide-react";
import type { Activity as ActivityRecord, Student } from "@/lib/types";
import { useMaterialTheme } from "@/hooks/useMaterialTheme";
import { NotesTabContent } from "./tabs/NotesTabContent";
import { RemindersTabContent } from "./tabs/RemindersTabContent";
import { TimelineTabContent } from "./tabs/TimelineTabContent";
import { ApplicationsTabContent } from "./tabs/ApplicationsTabContent";
import { TrackingTabContent } from "./tabs/TrackingTabContent";
import { DocumentsTab } from "./tabs/DocumentsTab";
import { CounsellingTab as CounsellingTabComponent } from "./tabs/CounsellingTab";
import { MessagesTabContent } from "./tabs/MessagesTabContent";
import { ActivityLogTabContent } from "./tabs/ActivityLogTabContent";
import { useActivities } from "@/hooks/useActivities";
import { getStaffDisplayName, useCounselors } from "@/hooks/useCounselors";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { StudentProgramsWorkspace } from "@/components/student-portal/StudentProgramsWorkspace";
import { useStudents } from "@/hooks/useStudents";
import { toggleShortlistedProgram } from "@/lib/student-portal/programs";
import { useInvoices } from "@/hooks/useInvoices";
import { useAuth } from "@/context/AuthContext";
import { useServiceRequests } from "@/hooks/useServiceRequests";
import { useMessages } from "@/hooks/useMessages";
import { TimelineFeed, type FeedItem } from "./timeline/TimelineFeed";

type ProfileSection = {
  id: string;
  label: string;
  icon: typeof UserRound;
  availability?: "planned";
};

const sections: ProfileSection[] = [
  { id: "profile", label: "Profile Details", icon: UserRound },
  { id: "timeline", label: "Timeline", icon: History },
  { id: "staff", label: "Assigned Staff", icon: Users },
  { id: "applications", label: "Applications", icon: GraduationCap },
  { id: "reminders", label: "Reminders", icon: CalendarClock },
  { id: "notes", label: "Notes", icon: FileText },
  { id: "courses", label: "Shortlisted Courses", icon: BookOpen },
  { id: "counselling", label: "Counselling", icon: MessageSquare },
  { id: "digilocker", label: "DigiLocker", icon: Shield, availability: "planned" },
  { id: "payments", label: "Payments", icon: Wallet },
  { id: "documents", label: "Documents", icon: ClipboardList },
  { id: "attendance", label: "Attendance QR", icon: QrCode, availability: "planned" },
  { id: "extracted", label: "Extracted Info", icon: Fingerprint, availability: "planned" },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "tracking", label: "Tracking Hub", icon: Activity, availability: "planned" },
  { id: "ai-calls", label: "AI Call Records", icon: Phone, availability: "planned" },
  { id: "phone-calls", label: "Phone Call Records", icon: Phone },
  { id: "activity", label: "Activity Logs", icon: Activity },
  { id: "interactions", label: "Interaction Logs", icon: Activity },
  { id: "reenquiries", label: "Re-Enquiries", icon: History },
  { id: "services", label: "Other Services", icon: BriefcaseBusiness },
];

function DetailField({ label, value }: { label: string; value?: string | number | null }) {
  const displayValue = value === undefined || value === null || value === "" ? "--" : String(value);
  return (
    <div className="min-h-[72px] border-b border-slate-200 py-3">
      <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-2 break-words text-sm text-slate-900">{displayValue}</p>
    </div>
  );
}

function ProfileDetails({ student }: { student: Student }) {
  const fields = [
    ["Alternate Email", student.alternateEmail], ["Alternate Mobile", student.alternateMobile],
    ["Preferred Intake", student.intake], ["Preferred Intake Year", student.preferredIntakeYear],
    ["Destination Country", student.destinationCountry], ["Area of Interest", student.areaOfInterest],
    ["Highest Education", student.highestEducation], ["English Test Score", student.testScore],
    ["Gender", student.gender], ["Current Grade", student.currentGrade],
    ["Branch", student.branch], ["UTM Source", student.utmSource],
    ["Email", student.email], ["Mobile", student.phone],
    ["Country", student.country], ["State / Region", student.state], ["City", student.city],
    ["Study Level", student.studyLevel], ["Funding Source", student.fundingSource],
    ["Work Experience", student.workExperience], ["Comments", student.notes],
  ] as const;

  return (
    <section className="min-w-0 p-5 sm:p-7" aria-labelledby="student-profile-details">
      <div className="mb-5 flex items-center gap-2 border-b border-slate-200 pb-4 text-[#24458f]">
        <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50"><UserRound className="size-4" /></span>
        <h2 id="student-profile-details" className="text-lg font-semibold">Profile Details</h2>
      </div>
      <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-4">
        {fields.map(([label, value]) => <DetailField key={label} label={label} value={value} />)}
      </div>
    </section>
  );
}

function AssignedStaffSection({ student, onUpdate }: { student: Student; onUpdate?: (updates: Partial<Student>) => Promise<void> | void }) {
  const { counselors, isLoading } = useCounselors();
  const [saving, setSaving] = useState(false);
  const assignedId = student.counselorId || student.assignedStaffId || "";
  const assigned = counselors.find((staff) => staff.id === assignedId);

  const handleAssignment = async (staffId: string) => {
    if (!onUpdate || saving) return;
    const staff = counselors.find((item) => item.id === staffId);
    setSaving(true);
    try {
      await onUpdate({
        counselorId: staff?.id || "",
        assignedStaffId: staff?.id || "",
        counselorName: staff ? getStaffDisplayName(staff) : "",
      });
      toast({ title: staff ? "Staff assigned" : "Assignment cleared", description: "The student profile has been updated." });
    } catch (error) {
      toast({ variant: "destructive", title: "Could not update assignment", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-2 border-b border-slate-200 pb-4 text-[#24458f]">
        <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50"><Users className="size-4" /></span>
        <h2 className="text-lg font-semibold">Assigned Staff</h2>
      </div>
      <div className="max-w-2xl space-y-5">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Current owner</p>
          <p className="mt-2 text-sm font-medium text-slate-900">{assigned ? getStaffDisplayName(assigned) : student.counselorName || "Unassigned"}</p>
        </div>
        <label className="block max-w-lg">
          <span className="mb-2 block text-sm font-medium text-slate-700">Assign counselor or agent</span>
          <select value={assignedId} disabled={isLoading || saving || !onUpdate} onChange={(event) => void handleAssignment(event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100">
            <option value="">Unassigned</option>
            {counselors.map((staff) => <option key={staff.id} value={staff.id}>{getStaffDisplayName(staff)}{staff.role ? ` · ${staff.role}` : ""}</option>)}
          </select>
        </label>
        {!isLoading && counselors.length === 0 && <p className="text-sm text-slate-500">No active staff members are available in this agency.</p>}
        {saving && <p className="text-xs text-slate-500">Saving assignment…</p>}
      </div>
    </section>
  );
}

function ShortlistedCoursesSection({ student }: { student: Student }) {
  const { updateStudent } = useStudents();
  const toggle = async (programId: string) => {
    const next = toggleShortlistedProgram(student.shortlistedProgramIds || [], programId);
    await updateStudent(student.id, { shortlistedProgramIds: next });
  };
  return <div className="p-5 sm:p-7"><StudentProgramsWorkspace student={student} onToggleShortlist={toggle} /></div>;
}

function PaymentsSection({ student }: { student: Student }) {
  const { trustedIdentity } = useAuth();
  const { invoices, loading, error, refresh } = useInvoices(student.id);
  const canViewLedger = trustedIdentity && ["admin", "superadmin", "finance", "accountant", "student", "parent"].includes(trustedIdentity.role);
  if (!canViewLedger) return <section className="p-5 sm:p-7"><h2 className="mb-4 text-lg font-semibold text-[#24458f]">Payments</h2><div className="rounded-xl bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">Finance access is required to view this student&apos;s invoice ledger.</div></section>;

  const formatMoney = (amount: number, currency: string) => {
    try { return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount); }
    catch { return `${currency} ${amount.toLocaleString()}`; }
  };
  const formatDate = (value: number) => value > 0 ? new Date(value).toLocaleDateString() : "--";
  return <section className="p-5 sm:p-7">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
      <div><h2 className="text-lg font-semibold text-[#24458f]">Invoices &amp; Payments</h2><p className="mt-1 text-xs text-slate-500">Recorded invoice balances for this student.</p></div>
      <Button variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Refresh</Button>
    </div>
    {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading invoice ledger…</p> : error ? <div className="rounded-xl bg-rose-50 px-5 py-6 text-center text-sm text-rose-700">Could not load the invoice ledger. Try refreshing.</div> : invoices.length === 0 ? <div className="rounded-xl bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">No invoices are recorded for this student.</div> :
      <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3 font-semibold">Description</th><th className="px-4 py-3 font-semibold">Due date</th><th className="px-4 py-3 font-semibold">Total</th><th className="px-4 py-3 font-semibold">Paid</th><th className="px-4 py-3 font-semibold">Balance</th><th className="px-4 py-3 font-semibold">Status</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{invoices.map((invoice) => <tr key={invoice.id} className="bg-white"><td className="px-4 py-3"><p className="font-medium text-slate-900">{invoice.description || invoice.type}</p><p className="mt-1 text-xs text-slate-500">{invoice.type}</p></td><td className="px-4 py-3 text-slate-600">{formatDate(invoice.dueDate)}</td><td className="px-4 py-3 tabular-nums text-slate-800">{formatMoney(invoice.amount, invoice.currency)}</td><td className="px-4 py-3 tabular-nums text-slate-800">{formatMoney(invoice.paidAmount, invoice.currency)}</td><td className="px-4 py-3 tabular-nums font-medium text-slate-900">{formatMoney(Math.max(0, invoice.amount - invoice.paidAmount), invoice.currency)}</td><td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{invoice.status}</span></td></tr>)}</tbody>
      </table></div>}
  </section>;
}

function PhoneCallRecordsSection({ student }: { student: Student }) {
  const { activities, loading, logActivity, refresh } = useActivities(student.id);
  const { profile } = useAuth();
  const [outcome, setOutcome] = useState("Connected");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const calls = activities.filter((activity) => activity.type === "call");

  const saveCall = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const minutes = duration.trim() ? Number(duration) : undefined;
    if (minutes !== undefined && (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440)) {
      toast({ variant: "destructive", title: "Invalid duration", description: "Enter call duration from 0 to 1,440 minutes." });
      return;
    }
    setSaving(true);
    try {
      await logActivity({
        studentId: student.id,
        type: "call",
        title: `Call · ${outcome}`,
        description: [minutes !== undefined ? `Duration: ${minutes} min` : "", notes.trim()].filter(Boolean).join("\n") || "No additional notes.",
      });
      setDuration("");
      setNotes("");
      toast({ title: "Call logged", description: "The call record was saved to the student timeline." });
      await refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Could not log call", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return <section className="space-y-5 p-5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4"><div><h2 className="text-lg font-semibold text-[#24458f]">Phone Call Records</h2><p className="mt-1 text-xs text-slate-500">Log calls manually; no telephony provider is connected.</p></div><Button type="button" variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Refresh</Button></div>
    <form onSubmit={saveCall} className="max-w-3xl space-y-3 rounded-xl bg-slate-50 p-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-600">Call outcome</span><select value={outcome} onChange={(event) => setOutcome(event.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900"><option>Connected</option><option>No answer</option><option>Busy</option><option>Callback requested</option><option>Wrong number</option></select></label>
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-600">Duration (minutes)</span><input type="number" min="0" max="1440" step="1" value={duration} onChange={(event) => setDuration(event.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900" placeholder="Optional" /></label>
      </div>
      <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-600">Call notes</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={5000} rows={3} className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900" placeholder="Summary and next steps" /></label>
      <div className="flex items-center justify-between gap-3"><span className="text-[11px] text-slate-500">Saved by {profile?.fullName || profile?.email || "current staff"}</span><Button type="submit" disabled={saving} className="rounded-full">{saving ? "Saving…" : "Log call"}</Button></div>
    </form>
    {loading ? <p className="py-6 text-center text-sm text-slate-500">Loading call history…</p> : calls.length === 0 ? <div className="rounded-xl bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">No calls have been logged for this student.</div> :
      <div className="space-y-3">{calls.map((call) => <article key={call.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="text-sm font-semibold text-slate-900">{call.title.replace(/^Call · /, "")}</h3><p className="mt-1 text-xs text-slate-500">{call.createdBy === profile?.uid ? profile?.fullName || "You" : call.createdBy} · {new Date(call.createdAt).toLocaleString()}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">Manual log</span></div><p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{call.description}</p></article>)}</div>}
  </section>;
}

function ReEnquiriesSection({ student }: { student: Student }) {
  const { activities, loading, logActivity } = useActivities(student.id);
  const [intake, setIntake] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const items = activities.filter((activity) => activity.type === "reenquiry");

  const saveReEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedIntake = intake.trim();
    if (!selectedIntake || selectedIntake.length > 120 || reason.trim().length > 2000) {
      toast({ variant: "destructive", title: "Check re-enquiry details", description: "Intake is required (up to 120 characters); reason must be 2,000 characters or fewer." });
      return;
    }
    setSaving(true);
    try {
      await logActivity({
        studentId: student.id,
        type: "reenquiry",
        title: `Re-enquiry · ${selectedIntake}`,
        description: reason.trim() || "No additional context provided.",
      });
      setIntake("");
      setReason("");
      toast({ title: "Re-enquiry recorded", description: "The intake history is saved to the student timeline." });
    } catch (error) {
      toast({ variant: "destructive", title: "Could not save re-enquiry", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return <section className="space-y-5 p-5 sm:p-7">
    <div className="border-b border-slate-200 pb-4"><h2 className="text-lg font-semibold text-[#24458f]">Re-Enquiries</h2><p className="mt-1 text-xs text-slate-500">Record a renewed study enquiry or a change in intended intake.</p></div>
    <form onSubmit={saveReEnquiry} className="max-w-3xl space-y-3 rounded-xl bg-slate-50 p-4">
      <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-600">Intake</span><input required maxLength={120} value={intake} onChange={(event) => setIntake(event.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900" placeholder="e.g. September 2027" /></label>
      <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-600">Reason or context</span><textarea rows={3} maxLength={2000} value={reason} onChange={(event) => setReason(event.target.value)} className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900" placeholder="Optional notes about the updated study plan" /></label>
      <div className="flex justify-end"><Button type="submit" disabled={saving || !intake.trim()} className="rounded-full">{saving ? "Saving…" : "Record re-enquiry"}</Button></div>
    </form>
    {loading ? <p className="py-6 text-center text-sm text-slate-500">Loading re-enquiry history…</p> : items.length === 0 ? <div className="rounded-xl bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">No re-enquiries have been recorded for this student.</div> :
      <div className="space-y-3">{items.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-2"><h3 className="text-sm font-semibold text-slate-900">{item.title.replace(/^Re-enquiry · /, "")}</h3><time className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</time></div><p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{item.description}</p><p className="mt-2 text-[11px] text-slate-500">Recorded by {item.createdBy}</p></article>)}</div>}
  </section>;
}

function OtherServicesSection({ student }: { student: Student }) {
  const { requests, loading, error, refresh, updateRequest } = useServiceRequests(student.id);
  const { trustedIdentity } = useAuth();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const canManage = trustedIdentity && ["admin", "superadmin", "counselor", "operations"].includes(trustedIdentity.role);
  const formatLabel = (key: string) => key.replace(/([A-Z])/g, " $1").replace(/^./, (character) => character.toUpperCase());
  const requestDetails = (request: (typeof requests)[number]) => Object.entries(request)
    .filter(([key, value]) => !["id", "agencyId", "studentId", "type", "status", "createdAt", "updatedAt"].includes(key)
      && (typeof value === "string" || typeof value === "boolean") && value !== "")
    .map(([key, value]) => [formatLabel(key), typeof value === "boolean" ? value ? "Yes" : "No" : value as string] as const);

  const setStatus = async (id: string, status: "New" | "In Progress" | "Fulfilled" | "Cancelled") => {
    setUpdatingId(id);
    try {
      await updateRequest(id, { status });
      toast({ title: "Service request updated", description: `Status changed to ${status}.` });
    } catch (cause) {
      toast({ variant: "destructive", title: "Could not update request", description: cause instanceof Error ? cause.message : "Please try again." });
    } finally {
      setUpdatingId(null);
    }
  };

  return <section className="space-y-5 p-5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4"><div><h2 className="text-lg font-semibold text-[#24458f]">Other Services</h2><p className="mt-1 text-xs text-slate-500">Accommodation, travel and visa service requests.</p></div><Button type="button" variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Refresh</Button></div>
    {loading ? <p className="py-6 text-center text-sm text-slate-500">Loading service requests…</p> : error ? <div className="space-y-3 rounded-xl bg-rose-50 px-5 py-6 text-center text-sm text-rose-700"><p>Could not load service requests for this student.</p><Button type="button" variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Retry</Button></div> : requests.length === 0 ? <div className="rounded-xl bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">No service requests have been recorded for this student.</div> :
      <div className="space-y-3">{requests.map((request) => <article key={request.id} className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-semibold text-slate-900">{request.type}</h3><p className="mt-1 text-xs text-slate-500">Created {new Date(request.createdAt).toLocaleString()} · Updated {new Date(request.updatedAt).toLocaleString()}</p></div>
          {canManage ? <select aria-label={`Update ${request.type} request status`} value={request.status} disabled={updatingId === request.id} onChange={(event) => void setStatus(request.id, event.target.value as "New" | "In Progress" | "Fulfilled" | "Cancelled")} className="h-9 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 disabled:opacity-60"><option>New</option><option>In Progress</option><option>Fulfilled</option><option>Cancelled</option></select> : <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">{request.status}</span>}
        </div>
        {requestDetails(request).length > 0 && <dl className="mt-4 grid grid-cols-1 gap-x-6 sm:grid-cols-2 xl:grid-cols-3">{requestDetails(request).map(([label, value]) => <div key={label} className="border-t border-slate-100 py-3"><dt className="text-[11px] font-semibold uppercase text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm text-slate-800">{value}</dd></div>)}</dl>}
      </article>)}</div>}
  </section>;
}

function InteractionLogsSection({ student }: { student: Student }) {
  const { activities, loading: activitiesLoading, refresh: refreshActivities } = useActivities(student.id);
  const { messages, loading: messagesLoading, refresh: refreshMessages } = useMessages(student.id);
  const interactionTypes = new Set<ActivityRecord["type"]>(["call", "email", "meeting", "reenquiry"]);

  const activityItems: FeedItem[] = activities
    .filter((activity) => interactionTypes.has(activity.type))
    .map((activity) => ({
      id: `activity-${activity.id}`,
      title: activity.title,
      description: activity.description,
      timestamp: activity.createdAt,
      author: activity.createdBy,
      type: activity.type === "call" ? "phone-call" : activity.type === "email" ? "email" : "system",
    }));

  const messageItems: FeedItem[] = messages.map((message) => {
    const [firstLine, ...remainingLines] = message.text.split("\n");
    const hasSubject = message.channel === "Email" && firstLine.startsWith("Subject: ");
    const body = hasSubject ? remainingLines.join("\n").trim() : message.text;
    const channelLabel = message.channel === "In-App" ? "Message" : message.channel;
    return {
      id: `message-${message.id}`,
      title: hasSubject ? `Email: ${firstLine.slice("Subject: ".length)}` : `${channelLabel} · ${message.status}`,
      description: body || "No message content.",
      timestamp: message.timestamp,
      author: `${message.senderName} · ${message.senderRole}`,
      type: message.channel === "Email" ? "email" : message.channel === "WhatsApp" ? "whatsapp" : "message",
    };
  });

  const refresh = () => {
    void refreshActivities();
    void refreshMessages();
  };

  return <section className="space-y-5 p-5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
      <div><h2 className="text-lg font-semibold text-[#24458f]">Interaction Logs</h2><p className="mt-1 text-xs text-slate-500">A combined history of conversations, calls, meetings, and re-enquiries.</p></div>
      <Button type="button" variant="outline" size="sm" onClick={refresh} className="rounded-full">Refresh</Button>
    </div>
    {activitiesLoading || messagesLoading
      ? <div className="space-y-3" aria-label="Loading interaction history"><div className="h-20 animate-pulse rounded-xl bg-slate-100" /><div className="h-20 animate-pulse rounded-xl bg-slate-100" /></div>
      : <TimelineFeed items={[...activityItems, ...messageItems]} emptyMessage="No interactions have been recorded for this student." />}
  </section>;
}

function PlannedSection({ label }: { label: string }) {
  return (
    <section className="p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-2 border-b border-slate-200 pb-4 text-[#24458f]">
        <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50"><Shield className="size-4" /></span>
        <h2 className="text-lg font-semibold">{label}</h2>
      </div>
      <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
        <p className="text-sm font-medium text-slate-800">This module is not enabled yet</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">It will appear here when its workflow and required integrations are ready. No records are being simulated.</p>
      </div>
    </section>
  );
}

interface StudentTabsProps {
  student: Student;
  onEdit?: () => void;
  onUpdate?: (updates: Partial<Student>) => Promise<void> | void;
}

export function StudentTabs({ student, onEdit, onUpdate }: StudentTabsProps) {
  useMaterialTheme();
  const [activeSection, setActiveSection] = useState("profile");
  const { activities, logActivity } = useActivities(student.id);
  const active = sections.find((section) => section.id === activeSection) ?? sections[0];
  const initials = student.name.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  const location = [student.city, student.state, student.country].filter(Boolean).join(", ") || "--";

  const renderSection = () => {
    if (active.availability === "planned") return <PlannedSection label={active.label} />;
    switch (active.id) {
      case "profile": return <ProfileDetails student={student} />;
      case "timeline": return <TimelineTabContent activities={activities} onLogActivity={(type, title, content) => logActivity({ type, title, description: content, studentId: student.id })} />;
      case "staff": return <AssignedStaffSection student={student} onUpdate={onUpdate} />;
      case "courses": return <ShortlistedCoursesSection student={student} />;
      case "payments": return <PaymentsSection student={student} />;
      case "phone-calls": return <PhoneCallRecordsSection student={student} />;
      case "reenquiries": return <ReEnquiriesSection student={student} />;
      case "services": return <OtherServicesSection student={student} />;
      case "interactions": return <InteractionLogsSection student={student} />;
      case "reminders": return <RemindersTabContent studentId={student.id} />;
      case "notes": return <NotesTabContent studentId={student.id} />;
      case "counselling": return <CounsellingTabComponent />;
      case "documents": return <DocumentsTab student={student} />;
      case "messages": return <MessagesTabContent student={student} />;
      case "activity": return <ActivityLogTabContent student={student} activities={activities} />;
      case "applications": return <ApplicationsTabContent student={student} />;
      case "tracking": return <TrackingTabContent studentId={student.id} agencyId={student.agencyId} />;
      default: return <PlannedSection label={active.label} />;
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white">
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#e2e9f6] text-sm font-semibold text-slate-600">{initials || "S"}</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="truncate text-base font-semibold text-slate-900">{student.name}</h1>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">{student.status}</span>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            <span>Stu. ID: {student.id}</span><span className="truncate">Email: {student.email || "--"}</span><span>Mobile: {student.phone || "--"}</span>
          </div>
        </div>
        {onEdit && <Button variant="outline" size="sm" onClick={onEdit} className="shrink-0 rounded-full">Edit</Button>}
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="hidden min-h-0 flex-col border-r border-slate-200 bg-[#f1f3f5] md:flex">
          <nav aria-label="Student profile sections" className="flex-1 space-y-1 overflow-y-auto p-3">
            {sections.map((section) => {
              const Icon = section.icon;
              const selected = activeSection === section.id;
              return (
                <button key={section.id} type="button" onClick={() => setActiveSection(section.id)} aria-current={selected ? "page" : undefined}
                  className={cn("flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition-colors", selected ? "bg-[#203d8f] text-white" : "text-slate-800 hover:bg-slate-200")}>
                  <Icon className="size-[18px] shrink-0" /><span className="min-w-0 flex-1 truncate">{section.label}</span>
                  {section.availability === "planned" && <span className={cn("rounded-full px-1.5 py-0.5 text-[9px] font-semibold", selected ? "bg-white/15 text-white" : "bg-slate-200 text-slate-600")}>SOON</span>}
                </button>
              );
            })}
          </nav>
          <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">{location}</div>
        </aside>

        <main className="min-h-0 min-w-0 overflow-y-auto">
          <div className="border-b border-slate-200 bg-white px-3 py-2 md:hidden">
            <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Student profile sections">
              {sections.map((section) => <button key={section.id} type="button" role="tab" aria-selected={activeSection === section.id}
                onClick={() => setActiveSection(section.id)} className={cn("flex h-9 shrink-0 items-center gap-2 rounded-full px-3 text-xs font-medium", activeSection === section.id ? "bg-[#203d8f] text-white" : "text-slate-700 hover:bg-slate-100")}>
                {section.label}{section.availability === "planned" && <span className="text-[9px] opacity-75">SOON</span>}
              </button>)}
            </div>
          </div>
          <div className="min-h-full">{renderSection()}</div>
        </main>
      </div>
    </div>
  );
}
