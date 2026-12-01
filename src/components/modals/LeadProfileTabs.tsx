"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import {
  User, Mail, Phone, Calendar, Globe, MapPin, GraduationCap, BookOpen, Award, Compass,
  Clock, Share2, Tag, MessageSquare, Plus, Trash2, CheckCircle2, AlertCircle, FileText,
  Upload, PhoneCall, History, Shield, Bell, DollarSign, RefreshCw, Send, Check, X, Search,
  Pencil, Building2, CheckSquare, Layers, Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Lead } from "./LeadProfileModal";
import { useCounselors, getStaffDisplayName, getStaffInitials, type CounselorRecord } from "@/hooks/useCounselors";
import { useInvoices } from "@/hooks/useInvoices";
import { useServiceRequests } from "@/hooks/useServiceRequests";
import { useMessages } from "@/hooks/useMessages";
import { listStudentCounsellingSessions } from "@/services/counselling-service";
import type { CounsellingSession } from "@/lib/counselling/types";
import { applicationService, type ApplicationWithMeta } from "@/app/dashboard/admissions-management/applicationService";
import { createCallLog, createReEnquiry, getCallLogs, getReEnquiries, type CallLogItem, type ReEnquiryItem } from "@/lib/leads/lead-modules";

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function formatDate(value: number | string | undefined) {
  if (value === undefined || value === "") return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function ProfileEmptyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">{children}</div>;
}

function toLeadEditValues(lead: Lead): Lead {
  const nameParts = lead.name?.trim().split(/\s+/) ?? [];
  return {
    ...lead,
    firstName: lead.firstName || nameParts[0] || "",
    lastName: lead.lastName || nameParts.slice(1).join(" "),
    phone: lead.phone || lead.mobile || "",
    testScore: lead.testScore || lead.testscore || "",
    comments: lead.comments || lead.additionalComments || lead.comment || "",
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Material 3 Filled Input Helper
// ─────────────────────────────────────────────────────────────────────────────
function MaterialFilledInput({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-1">
        {label}
      </label>
      <div className="group relative bg-surface-variant/80 dark:bg-muted/40 rounded-t-xl border-b-2 border-muted-foreground/30 focus-within:border-primary transition-all">
        <input
          id={id}
          className="w-full bg-transparent px-4 py-3 text-sm font-semibold outline-none placeholder:text-muted-foreground/40 text-foreground"
          {...props}
        />
      </div>
      {error && <p className="text-[11px] text-destructive px-1">{error}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. StudentInfoTab (Full-Bleed Bento Box Architecture)
// ─────────────────────────────────────────────────────────────────────────────
export function StudentInfoTab({ lead, onUpdate }: { lead: Lead; onUpdate?: (d: Partial<Lead>) => Promise<void> | void }) {
  const [isEditing, setIsEditing] = useState(false);
  const { register, handleSubmit, reset } = useForm<Lead>({ defaultValues: toLeadEditValues(lead) });

  useEffect(() => {
    reset(toLeadEditValues(lead));
    setIsEditing(false);
  }, [lead, reset]);

  const onSubmit = async (data: Lead) => {
    const fullName = [data.firstName, data.lastName].filter((part) => typeof part === "string" && part.trim()).join(" ");
    const updated = {
      ...data,
      name: fullName || data.name,
      phone: data.phone || "",
      mobile: data.phone || "",
      testScore: data.testScore || "",
      testscore: data.testScore || "",
      comments: data.comments || "",
      additionalComments: data.comments || "",
    };
    await onUpdate?.(updated);
    setIsEditing(false);
    toast({ title: "Profile Updated", description: "Student information saved successfully." });
  };

  const derivedFirstName = lead?.firstName || (lead?.name ? lead.name.split(" ")[0] : "");
  const derivedLastName = lead?.lastName || (lead?.name ? lead.name.split(" ").slice(1).join(" ") : "");
  const fullName = lead?.name || `${derivedFirstName} ${derivedLastName}`.trim() || "—";

  return (
    <div className="w-full h-full flex flex-col relative overflow-hidden bg-background">
      <form id="student-info-form" onSubmit={handleSubmit(onSubmit)} className="w-full h-full flex flex-col overflow-hidden">
        {/* Scrollable Bento Grid Area */}
        <div className="flex-1 overflow-y-auto p-6 pb-24 scrollbar-thin">
          <AnimatePresence mode="wait">
            <motion.div
              key={isEditing ? "edit" : "view"}
              initial={{ opacity: 0, x: isEditing ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isEditing ? -20 : 20 }}
              transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            >
              {isEditing ? (
                /* Edit Mode Bento Grid */
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
                  {/* Bento Card 1: Personal */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2">
                      <User className="w-4 h-4" /> Personal Identity
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <MaterialFilledInput label="First Name" {...register("firstName")} />
                      <MaterialFilledInput label="Last Name" {...register("lastName")} />
                      <MaterialFilledInput label="Email Address" type="email" {...register("email")} />
                      <MaterialFilledInput label="Phone / Mobile" type="tel" {...register("phone")} />
                      <MaterialFilledInput label="Gender" placeholder="e.g. Female" {...register("gender")} />
                      <MaterialFilledInput label="Date of Birth" type="date" {...register("birthday")} />
                      <MaterialFilledInput label="Country of Origin" {...register("country")} />
                      <MaterialFilledInput label="City" {...register("city")} />
                    </div>
                  </div>

                  {/* Bento Card 2: Academic */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" /> Academic Profile
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <MaterialFilledInput label="Highest Education" placeholder="e.g. Bachelor's" {...register("highestEducation")} />
                      <MaterialFilledInput label="Area of Interest" placeholder="e.g. Computer Science" {...register("areaOfInterest")} />
                      <MaterialFilledInput label="Test Score" placeholder="e.g. IELTS 7.5" {...register("testScore")} />
                      <MaterialFilledInput label="Destination Country" placeholder="e.g. Australia" {...register("destinationCountry")} />
                    </div>
                  </div>

                  {/* Bento Card 3: Marketing */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2">
                      <Share2 className="w-4 h-4" /> Lead &amp; Marketing Attribution
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <MaterialFilledInput label="Lead Source" placeholder="e.g. Walk-in" {...register("source")} />
                      <MaterialFilledInput label="UTM Source" placeholder="e.g. google" {...register("utmSource")} />
                      <MaterialFilledInput label="UTM Medium" placeholder="e.g. cpc" {...register("utmMedium")} />
                      <MaterialFilledInput label="UTM Campaign" placeholder="e.g. fall_intake" {...register("utmCampaign")} />
                    </div>
                  </div>

                  {/* Bento Card 4: System */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2">
                      <Clock className="w-4 h-4" /> System &amp; Notes
                    </h4>
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-1">Additional Comments</label>
                      <Textarea {...register("comments")} className="mt-1 rounded-2xl bg-surface-variant/80 border-b-2 border-muted-foreground/30 text-xs" rows={4} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full p-5 sm:p-7">
                  <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      { label: "Mobile", value: lead.phone || lead.mobile, icon: Phone },
                      { label: "Email", value: lead.email, icon: Mail },
                      { label: "Birthday", value: lead.birthday, icon: Calendar },
                      { label: "Location", value: [lead.city, lead.country].filter(Boolean).join(", "), icon: MapPin },
                    ].map(({ label, value, icon: Icon }) => (
                      <div key={label} className="flex min-w-0 items-start gap-3 rounded-xl px-2 py-2">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600"><Icon className="size-4" /></span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
                          <p className="mt-1 break-words text-sm text-slate-900">{typeof value === "string" && value.trim() ? value : "--"}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-2 text-[#24458f]"><span className="flex size-8 items-center justify-center rounded-md bg-blue-50"><User className="size-4" /></span><h3 className="text-lg font-semibold">Profile Details</h3></div>
                    <Button type="button" variant="outline" onClick={() => setIsEditing(true)} className="h-9 rounded-full px-4 text-slate-600"><Pencil className="mr-2 size-4" />Edit</Button>
                  </div>
                  <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      ["First Name", lead.firstName || fullName], ["Last Name", lead.lastName], ["Gender", lead.gender], ["Date of Birth", lead.birthday],
                      ["Country of Origin", lead.country], ["City", lead.city], ["Alternate Email", lead.alternateEmail], ["Alternate Mobile", lead.alternateMobile],
                      ["Preferred Intake", lead.preferredIntake || lead.intake], ["Preferred Intake Year", lead.preferredIntakeYear || lead.intakeYear], ["Destination Country (Want to Study In)", lead.destinationCountry], ["Area of Interest", lead.areaOfInterest],
                      ["Highest Education", lead.highestEducation], ["Test Score", lead.testscore || lead.testScore], ["Select Branch", lead.branch || lead.selectedBranch], ["Lead Source", lead.leadSource || lead.source],
                      ["UTM Source", lead.utmSource], ["UTM Medium", lead.utmMedium], ["Comment", lead.comments || lead.additionalComments],
                    ].map(([label, value]) => <div key={label} className="min-h-[82px] border-b border-slate-200 py-4">
                      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
                      <p className="mt-2 break-words text-sm text-slate-900">{typeof value === "string" && value.trim() ? value : "--"}</p>
                    </div>)}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pinned Floating Action Bar Footer */}
        <div className="absolute bottom-0 left-0 w-full p-4 border-t border-muted bg-background/90 backdrop-blur-xl flex justify-end gap-3 z-10">
          {isEditing ? (
            <>
              <Button type="button" variant="ghost" onClick={() => setIsEditing(false)} className="rounded-full px-6 font-bold text-xs">
                Cancel
              </Button>
              <Button type="submit" className="rounded-full px-7 font-black text-xs bg-primary text-primary-foreground shadow-lg">
                Save Changes
              </Button>
            </>
          ) : (
            <Button type="button" onClick={() => setIsEditing(true)} className="rounded-full px-7 font-black text-xs bg-primary text-primary-foreground shadow-lg">
              <Pencil className="w-3.5 h-3.5 mr-2" /> Edit Student Info
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AdmissionsProfileTab (Application Details Bento Box Architecture)
// ─────────────────────────────────────────────────────────────────────────────
export function AdmissionsProfileTab({ studentId, isConverted }: { studentId: string | undefined; isConverted: boolean }) {
  const [applications, setApplications] = useState<ApplicationWithMeta[]>([]);
  const [isLoading, setIsLoading] = useState(isConverted && Boolean(studentId));
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!studentId || !isConverted) {
      setApplications([]);
      setIsLoading(false);
      setLoadFailed(false);
      return () => { active = false; };
    }
    setIsLoading(true);
    setLoadFailed(false);
    void applicationService.getApplicationsByStudent(studentId).then((items) => {
      if (active) setApplications(items);
    }).catch(() => {
      if (active) setLoadFailed(true);
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [studentId, isConverted]);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Applications</h3>
      {isLoading ? <div className="py-8 text-center text-sm text-muted-foreground">Loading linked applications…</div> : loadFailed ? (
        <ProfileEmptyState>Could not load applications for this student. Please retry from the Applications workspace.</ProfileEmptyState>
      ) : applications.length === 0 ? (
        <ProfileEmptyState>{isConverted ? "No applications are recorded for this student yet." : "Applications become available after this lead is converted to a student."}</ProfileEmptyState>
      ) : <div className="space-y-3">
        {applications.map((application) => (
          <article key={application.id} className="space-y-3 rounded-2xl bg-muted/30 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="truncate text-sm font-semibold text-foreground">{application.program || "Program not set"}</h4>
                <p className="mt-1 truncate text-xs text-muted-foreground">{application.university || "Institution not set"}</p>
              </div>
              <Badge variant="outline" className="rounded-full">{application.status || "Status unavailable"}</Badge>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              {application.intake && <span>Intake: {application.intake}</span>}
              {application.destinationCountry && <span>Destination: {application.destinationCountry}</span>}
              {application.createdAt && <span>Created: {formatDate(application.createdAt)}</span>}
            </div>
          </article>
        ))}
      </div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. TimelineTab
// ─────────────────────────────────────────────────────────────────────────────
export function TimelineTab({ lead }: { lead: Lead }) {
  const parseDate = (value: unknown) => {
    if (typeof value !== "string" && typeof value !== "number") return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };
  const createdAt = parseDate(lead.createdAt);
  const updatedAt = parseDate(lead.updatedAt);
  const events = [
    ...(createdAt ? [{ title: "Lead created", date: createdAt, desc: lead.createdByName || lead.createdBy ? `Created by ${lead.createdByName || lead.createdBy}.` : "Lead record created." }] : []),
    ...(updatedAt && (!createdAt || updatedAt.getTime() > createdAt.getTime()) ? [{ title: "Profile updated", date: updatedAt, desc: "The lead profile was updated." }] : []),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Activity Timeline</h3>
      <div className="relative pl-6 border-l-2 border-primary/30 space-y-6">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
        ) : events.map((e) => (
          <div key={e.title} className="relative group">
            <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-primary ring-4 ring-background" />
            <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-foreground">{e.title}</span>
                <span className="text-[10px] text-muted-foreground font-semibold">{e.date.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">{e.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. AssignedStaffTab
// ─────────────────────────────────────────────────────────────────────────────
export function AssignedStaffTab({ lead, onUpdate }: { lead: Lead; onUpdate: (updates: Partial<Lead>) => Promise<void> }) {
  const { counselors, isLoading: isLoadingUsers } = useCounselors();
  const [search, setSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const assignedId = lead.assignedAgentId || lead.assigned_staff_id || lead.assignedStaff?.id || lead.assignedStaff?.uid;

  const filteredStaff = useMemo(() => {
    if (!search.trim()) return counselors;
    const q = search.toLowerCase();
    return counselors.filter(
      (user) => [getStaffDisplayName(user), user.email, user.role].some((value) => value?.toLowerCase().includes(q)),
    );
  }, [counselors, search]);

  const toggleAssign = async (user: CounselorRecord) => {
    const unassigning = assignedId === user.id;
    const name = getStaffDisplayName(user);
    setIsSaving(true);
    try {
      await onUpdate(unassigning
        ? { assignedAgentId: "", assigned_staff_id: "", assignedStaff: undefined }
        : { assignedAgentId: user.uid || user.id, assigned_staff_id: user.uid || user.id, assignedStaff: { id: user.uid || user.id, name } });
      toast({ title: unassigning ? "Staff unassigned" : "Staff assigned", description: unassigning ? `${name} was removed from this lead.` : `${name} is now assigned to this lead.` });
    } catch {
      toast({ variant: "destructive", title: "Assignment not saved", description: "The lead assignment could not be updated." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border/50">
        <h3 className="text-lg font-black text-foreground">Assigned Staff & Counselors</h3>
        <Badge variant="secondary" className="rounded-full px-3 py-1 font-bold text-xs">
          {assignedId ? "1 Assigned" : "Unassigned"}
        </Badge>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search staff by name, email, or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11 rounded-full bg-surface-variant/80 text-xs border-border/40 focus:bg-background transition-colors"
        />
      </div>

      {/* Staff List */}
      {isLoadingUsers ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <p className="text-xs font-medium">Loading staff from database...</p>
        </div>
      ) : filteredStaff.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm font-semibold">No staff members found.</p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
          {filteredStaff.map((u) => {
            const isAssigned = assignedId === u.id || assignedId === u.uid;
            const name = getStaffDisplayName(u);
            const initials = getStaffInitials(u);

            return (
              <div
                key={u.id}
                className={cn(
                  "flex items-center justify-between p-3.5 rounded-2xl border transition-all",
                  isAssigned
                    ? "bg-primary/5 border-primary/40 shadow-sm"
                    : "bg-muted/30 border-border/40 hover:bg-muted/60"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={cn(
                    "w-9 h-9 rounded-full font-black text-xs flex items-center justify-center shrink-0 shadow-sm",
                    isAssigned ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                  )}>
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">{name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      <span className="capitalize font-semibold text-primary">{u.role || "Staff"}</span>
                      {u.email ? ` • ${u.email}` : ""}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={isAssigned ? "destructive" : "default"}
                  disabled={isSaving}
                  onClick={() => void toggleAssign(u)}
                  className={cn(
                    "rounded-full text-xs font-bold px-4 h-8 shadow-sm transition-all",
                    isAssigned
                      ? "bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive border border-destructive/20"
                      : "bg-primary text-primary-foreground hover:opacity-90"
                  )}
                >
                  {isAssigned ? (
                    <>
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Unassign
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5 mr-1" /> Assign
                    </>
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// 4. ReminderTab
// ─────────────────────────────────────────────────────────────────────────────
export function ReminderTab({ leadId }: { leadId: string | undefined }) {
  const [reminders, setReminders] = useState<import("@/lib/leads/lead-modules").ReminderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [note, setNote] = useState("");
  const [date, setDate] = useState("");

  const loadReminders = useCallback(async () => {
    if (!leadId) {
      setReminders([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await import("@/lib/leads/lead-modules").then(m => m.getReminders(leadId));
      setReminders(data);
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to load reminders." });
    } finally {
      setIsLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadId) {
      toast({ variant: "destructive", title: "Lead not saved", description: "Save this lead before adding a reminder." });
      return;
    }
    if (!note.trim() || !date) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Please enter note and date." });
      return;
    }

    try {
      setIsSubmitting(true);
      const newRem = await import("@/lib/leads/lead-modules").then(m => m.createReminder(leadId, { note, date }));
      setReminders(prev => [newRem, ...prev]);
      setNote("");
      setDate("");
      toast({ title: "Reminder Set", description: "Follow-up schedule created." });
    } catch (err) {
      toast({ variant: "destructive", title: "Action Failed", description: "Could not create reminder." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: "Pending" | "Completed") => {
    if (!leadId) return;
    try {
      // Optimistic update
      setReminders(prev => prev.map(r => r.id === id ? { ...r, status: currentStatus === "Pending" ? "Completed" : "Pending" } : r));
      await import("@/lib/leads/lead-modules").then(m => m.toggleReminderStatus(id, currentStatus, leadId));
      toast({ title: "Status Updated", description: "Reminder status changed." });
    } catch (err) {
      loadReminders();
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update status." });
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Follow-up Reminders</h3>
      <form onSubmit={handleAdd} className="space-y-3 p-4 rounded-2xl bg-muted/20 border border-border/40">
        <Input placeholder="Reminder details…" value={note} onChange={e => setNote(e.target.value)} className="rounded-xl bg-surface-variant/80 text-xs" />
        <div className="flex gap-2">
          <Input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} className="rounded-xl bg-surface-variant/80 text-xs" />
          <Button type="submit" disabled={isSubmitting || !leadId} className="rounded-full bg-primary text-primary-foreground font-bold text-xs px-5">
            {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Add"}
          </Button>
        </div>
      </form>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : reminders.length === 0 ? (
        <div className="text-center py-10 text-xs text-muted-foreground font-medium">
          No follow-up reminders created yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reminders.map(r => (
            <div key={r.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/30 border border-border/40">
              <div className="flex items-start gap-3">
                <Bell className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-foreground">{r.note}</p>
                  <p className="text-[10px] text-muted-foreground">{r.date}</p>
                </div>
              </div>
              <button onClick={() => handleToggleStatus(r.id, r.status)}>
                <Badge variant="outline" className={cn("rounded-full text-[10px] cursor-pointer hover:opacity-80 transition-opacity", r.status === "Completed" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-amber-500/10 text-amber-600 border-amber-500/20")}>
                  {r.status}
                </Badge>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. NotesTab
// ─────────────────────────────────────────────────────────────────────────────
export function NotesTab({ leadId }: { leadId: string | undefined }) {
  const { profile } = useAuth();
  const [notes, setNotes] = useState<import("@/lib/leads/lead-modules").NoteItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [text, setText] = useState("");

  const loadNotes = useCallback(async () => {
    if (!leadId) {
      setNotes([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await import("@/lib/leads/lead-modules").then(m => m.getNotes(leadId));
      setNotes(data);
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to load notes." });
    } finally {
      setIsLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleAdd = async () => {
    if (!text.trim()) {
      toast({ variant: "destructive", title: "Empty Note", description: "Please type note content." });
      return;
    }

    try {
      setIsSubmitting(true);
      if (!leadId) throw new Error("A saved lead is required to add a note.");
      const newNote = await import("@/lib/leads/lead-modules").then(m => m.createNote(
        leadId,
        text,
        profile?.fullName || "Staff member",
        profile?.uid,
      ));
      setNotes(prev => [newNote, ...prev]);
      setText("");
      toast({ title: "Note Added", description: "Internal note saved." });
    } catch (err) {
      toast({ variant: "destructive", title: "Save Failed", description: "Could not save internal note." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Internal Notes</h3>
      <div className="space-y-3">
        <Textarea placeholder="Type an internal note…" value={text} onChange={e => setText(e.target.value)} className="rounded-2xl bg-surface-variant/80 text-xs" />
        <Button onClick={handleAdd} disabled={isSubmitting} className="rounded-full bg-primary text-primary-foreground font-bold text-xs px-6">
          {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save Note"}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : notes.length === 0 ? (
        <div className="text-center py-10 text-xs text-muted-foreground font-medium">
          No internal notes added yet.
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map(n => (
            <div key={n.id} className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-foreground">{n.author}</span>
                <span className="text-[10px] text-muted-foreground">{n.time}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{n.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. ShortlistedCoursesTab
// ─────────────────────────────────────────────────────────────────────────────
export function ShortlistedCoursesTab({ leadId }: { leadId: string | undefined }) {
  const [courses, setCourses] = useState<import("@/lib/leads/lead-modules").ShortlistedProgram[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [uni, setUni] = useState("");
  const [prog, setProg] = useState("");
  const [country, setCountry] = useState("");

  const loadPrograms = useCallback(async () => {
    if (!leadId) {
      setCourses([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const records = await import("@/lib/leads/lead-modules").then((m) => m.getShortlistedPrograms(leadId));
      setCourses(records);
    } catch {
      toast({ variant: "destructive", title: "Programs unavailable", description: "Could not load this lead's shortlisted programs." });
    } finally {
      setIsLoading(false);
    }
  }, [leadId]);

  useEffect(() => { void loadPrograms(); }, [loadPrograms]);

  const handleAdd = async () => {
    if (!leadId || !uni.trim() || !prog.trim()) {
      toast({ variant: "destructive", title: "Missing details", description: "Enter an institution and program for this saved lead." });
      return;
    }
    setIsSaving(true);
    try {
      const created = await import("@/lib/leads/lead-modules").then((m) => m.addShortlistedProgram(leadId, { institution: uni, program: prog, country }));
      setCourses((current) => [created, ...current]);
      setUni("");
      setProg("");
      setCountry("");
      toast({ title: "Program shortlisted", description: `${created.program} saved to this lead.` });
    } catch {
      toast({ variant: "destructive", title: "Could not shortlist program", description: "The lead record was not changed." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async (programId: string) => {
    if (!leadId) return;
    setRemovingId(programId);
    try {
      await import("@/lib/leads/lead-modules").then((m) => m.removeShortlistedProgram(leadId, programId));
      setCourses((current) => current.filter((item) => item.id !== programId));
      toast({ title: "Program removed", description: "The shortlist was updated." });
    } catch {
      toast({ variant: "destructive", title: "Could not remove program", description: "The lead record was not changed." });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Shortlisted Programs</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input aria-label="Institution" placeholder="University name…" value={uni} onChange={e => setUni(e.target.value)} className="rounded-xl bg-surface-variant/80 text-xs" disabled={!leadId || isSaving} />
        <Input aria-label="Program" placeholder="Program / Degree…" value={prog} onChange={e => setProg(e.target.value)} className="rounded-xl bg-surface-variant/80 text-xs" disabled={!leadId || isSaving} />
        <Input aria-label="Country" placeholder="Country (optional)" value={country} onChange={e => setCountry(e.target.value)} className="rounded-xl bg-surface-variant/80 text-xs" disabled={!leadId || isSaving} />
      </div>
      <Button onClick={() => void handleAdd()} disabled={!leadId || isSaving || !uni.trim() || !prog.trim()} className="rounded-full bg-primary text-primary-foreground font-bold text-xs px-5">
        {isSaving ? "Saving…" : "Add Program"}
      </Button>

      <div className="space-y-3">
        {isLoading ? <div className="py-8 text-center text-sm text-muted-foreground">Loading shortlisted programs…</div> : courses.length === 0 ? (
          <div className="rounded-2xl bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">No programs shortlisted for this lead yet.</div>
        ) : courses.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-3 rounded-2xl bg-muted/30 p-4">
            <div className="min-w-0">
              <p className="truncate text-xs font-black text-foreground">{c.program}</p>
              <p className="mt-1 truncate text-[10px] text-muted-foreground">{c.institution}{c.country ? ` · ${c.country}` : ""}</p>
            </div>
            <Badge variant="outline" className="shrink-0 rounded-full border-primary/20 bg-primary/10 text-[10px] text-primary">
              {c.status}
            </Badge>
            <Button variant="ghost" size="icon" aria-label={`Remove ${c.program}`} title="Remove program" disabled={removingId === c.id} onClick={() => void handleRemove(c.id)} className="size-8 shrink-0 rounded-full text-muted-foreground hover:text-destructive">
              {removingId === c.id ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. PaymentsTab
// ─────────────────────────────────────────────────────────────────────────────
export function PaymentsTab({ leadId }: { leadId: string | undefined }) {
  const { trustedIdentity } = useAuth();
  const { invoices, loading, error, refresh } = useInvoices(leadId || "__no-linked-student__");
  const canViewInvoices = trustedIdentity && ["admin", "superadmin", "finance", "accountant"].includes(trustedIdentity.role);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Financial Ledger</h3>
      {!canViewInvoices ? <ProfileEmptyState>Financial records are available to Finance and Admin roles.</ProfileEmptyState> : error ? (
        <div className="space-y-3"><ProfileEmptyState>Could not load this student's invoices.</ProfileEmptyState><Button variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Retry</Button></div>
      ) : loading ? <div className="py-8 text-center text-sm text-muted-foreground">Loading linked invoices…</div> : invoices.length === 0 ? (
        <ProfileEmptyState>{leadId ? "No invoices are recorded for this linked student." : "Save and convert this lead before linking invoices."}</ProfileEmptyState>
      ) : (
        <div className="space-y-3">
          {invoices.map((invoice) => {
            const outstanding = Math.max(0, invoice.amount - invoice.paidAmount);
            return <div key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted/30 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{invoice.description || invoice.type}</p>
                <p className="mt-1 text-xs text-muted-foreground">{invoice.id} · Due {formatDate(invoice.dueDate)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Paid {formatCurrency(invoice.paidAmount, invoice.currency)} · Outstanding {formatCurrency(outstanding, invoice.currency)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-foreground">{formatCurrency(invoice.amount, invoice.currency)}</span>
                <Badge variant="outline" className={cn("rounded-full text-[10px]", invoice.status === "Paid" ? "bg-emerald-500/10 text-emerald-600" : invoice.status === "Partial" ? "bg-blue-500/10 text-blue-600" : "bg-amber-500/10 text-amber-600")}>{invoice.status}</Badge>
              </div>
            </div>;
          })}
          <Button variant="ghost" size="sm" onClick={() => void refresh()} className="rounded-full">Refresh ledger</Button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. CounsellingTab
// ─────────────────────────────────────────────────────────────────────────────
export function CounsellingTab({ leadId }: { leadId: string | undefined }) {
  const { trustedIdentity } = useAuth();
  const [sessions, setSessions] = useState<CounsellingSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!leadId || !trustedIdentity) {
      setSessions([]);
      setIsLoading(false);
      setLoadFailed(false);
      return () => { active = false; };
    }
    setIsLoading(true);
    setLoadFailed(false);
    void listStudentCounsellingSessions(leadId, trustedIdentity).then((items) => {
      if (active) setSessions(items);
    }).catch(() => {
      if (active) setLoadFailed(true);
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [leadId, trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role]);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Counselling Sessions</h3>
      {isLoading ? <div className="py-8 text-center text-sm text-muted-foreground">Loading counselling history…</div> : loadFailed ? (
        <ProfileEmptyState>Could not load counselling history. Please try again from the Counsellings workspace.</ProfileEmptyState>
      ) : sessions.length === 0 ? (
        <ProfileEmptyState>{leadId ? "No counselling sessions are recorded for this linked student." : "Save and convert this lead before linking counselling sessions."}</ProfileEmptyState>
      ) : <div className="space-y-3">
        {sessions.map((session) => (
          <div key={session.id} className="space-y-1 rounded-2xl bg-muted/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">{session.topic}</span>
              <Badge variant="outline" className="rounded-full capitalize">{session.status.replace("-", " ")}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">{session.date} · {session.time}</p>
            <p className="text-xs text-primary">Counselor: {session.counselorName || session.counselorId}</p>
            {session.outcomeNotes && <p className="text-sm text-muted-foreground">{session.outcomeNotes}</p>}
          </div>
        ))}
      </div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. DocumentsTab
// ─────────────────────────────────────────────────────────────────────────────
export function DocumentsTab({ leadId }: { leadId: string | undefined }) {
  const [docs, setDocs] = useState<import("@/lib/leads/lead-modules").DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const loadDocuments = useCallback(async () => {
    if (!leadId) {
      setDocs([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await import("@/lib/leads/lead-modules").then(m => m.getDocuments(leadId));
      setDocs(data);
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to load documents." });
    } finally {
      setIsLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!leadId) {
      toast({ variant: "destructive", title: "Lead not saved", description: "Save this lead before adding a document record." });
      e.target.value = "";
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("name", file.name);

      const newDoc = await import("@/lib/leads/lead-modules").then(m => m.uploadDocument(leadId, formData));
      setDocs(prev => [newDoc, ...prev]);
      toast({ title: "Document record added", description: "Name and file details were saved locally. File contents are not stored or uploaded in this build." });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload document." });
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleUpdateStatus = async (docId: string, status: "Approved" | "Pending" | "Rejected") => {
    if (!leadId) return;
    try {
      setDocs(prev => prev.map(d => d.id === docId ? { ...d, status } : d));
      await import("@/lib/leads/lead-modules").then(m => m.updateDocumentStatus(docId, status, leadId));
      toast({ title: "Status Updated", description: `Document status changed to ${status}.` });
    } catch (err) {
      loadDocuments();
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update status." });
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Document Management</h3>
      
      <label className="p-4 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/30 transition-colors block text-center">
        <input type="file" onChange={handleFileUpload} className="hidden" />
        {isUploading ? (
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        ) : (
          <Upload className="w-6 h-6 text-primary" />
        )}
        <span className="text-xs font-bold text-muted-foreground">
          {isUploading ? "Saving file details..." : "Add a lead verification document record"}
        </span>
      </label>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : docs.length === 0 ? (
        <div className="text-center py-10 text-xs text-muted-foreground font-medium">
          No documents uploaded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {docs.map((d) => (
            <div key={d.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/30 border border-border/40">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <p className="text-xs font-bold text-foreground">{d.name}</p>
                  <p className="text-[10px] text-muted-foreground">Uploaded {d.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={cn("rounded-full text-[10px]", d.status === "Approved" ? "bg-emerald-500/10 text-emerald-600" : d.status === "Pending" ? "bg-amber-500/10 text-amber-600" : "bg-rose-500/10 text-rose-600")}>
                  {d.status}
                </Badge>
                <button
                  onClick={() => handleUpdateStatus(d.id, d.status === "Approved" ? "Rejected" : "Approved")}
                  className="text-[10px] text-primary hover:underline font-bold px-2 py-0.5"
                >
                  Toggle
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. PhoneCallRecordsTab
// ─────────────────────────────────────────────────────────────────────────────
export function PhoneCallRecordsTab({ leadId }: { leadId: string | undefined }) {
  const { profile } = useAuth();
  const [calls, setCalls] = useState<CallLogItem[]>([]);
  const [outcome, setOutcome] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(Boolean(leadId));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    if (!leadId) { setCalls([]); setLoading(false); return; }
    setLoading(true);
    setFailed(false);
    try { setCalls(await getCallLogs(leadId)); }
    catch { setFailed(true); }
    finally { setLoading(false); }
  }, [leadId]);
  useEffect(() => { void refresh(); }, [refresh]);

  const saveCall = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!leadId || !outcome.trim() || saving) return;
    setSaving(true);
    try {
      await createCallLog(leadId, {
        outcome,
        ...(duration.trim() ? { durationMinutes: Number(duration) } : {}),
        notes,
        createdBy: profile?.fullName || "Staff member",
      });
      setOutcome(""); setDuration(""); setNotes("");
      await refresh();
      toast({ title: "Call logged", description: "The call record is saved to this lead." });
    } catch (error) {
      toast({ variant: "destructive", title: "Could not save call", description: error instanceof Error ? error.message : "Please try again." });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <h3 className="border-b border-border/50 pb-2 text-lg font-black text-foreground">Phone Call Logs</h3>
      <form onSubmit={saveCall} className="space-y-3 rounded-2xl bg-muted/20 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <Input required value={outcome} onChange={(event) => setOutcome(event.target.value)} placeholder="Call outcome" className="rounded-xl bg-background" />
          <Input type="number" min="0" max="1440" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="Minutes" className="rounded-xl bg-background" />
        </div>
        <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Call notes" rows={2} className="rounded-xl bg-background" />
        <Button type="submit" size="sm" disabled={!leadId || !outcome.trim() || saving} className="rounded-full"><PhoneCall className="mr-2 size-4" />{saving ? "Saving…" : "Log call"}</Button>
      </form>
      {loading ? <p className="py-6 text-center text-sm text-muted-foreground">Loading call history…</p> : failed ? (
        <div className="space-y-3"><ProfileEmptyState>Call history could not be loaded.</ProfileEmptyState><Button variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Retry</Button></div>
      ) : calls.length === 0 ? <ProfileEmptyState>No calls have been logged for this lead.</ProfileEmptyState> : (
        <div className="space-y-3">{calls.map((call) => <article key={call.id} className="space-y-1 rounded-2xl bg-muted/30 p-4">
          <div className="flex flex-wrap justify-between gap-2"><span className="text-sm font-semibold text-foreground">{call.outcome}{call.durationMinutes !== undefined ? ` · ${call.durationMinutes} min` : ""}</span><span className="text-xs text-muted-foreground">{formatDate(call.createdAt)} · {call.createdBy}</span></div>
          {call.notes && <p className="text-sm text-muted-foreground">{call.notes}</p>}
        </article>)}</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 11. ReEnquiriesTab
// ─────────────────────────────────────────────────────────────────────────────
export function ReEnquiriesTab({ leadId }: { leadId: string | undefined }) {
  const { profile } = useAuth();
  const [items, setItems] = useState<ReEnquiryItem[]>([]);
  const [intake, setIntake] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(Boolean(leadId));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    if (!leadId) { setItems([]); setLoading(false); return; }
    setLoading(true); setFailed(false);
    try { setItems(await getReEnquiries(leadId)); }
    catch { setFailed(true); }
    finally { setLoading(false); }
  }, [leadId]);
  useEffect(() => { void refresh(); }, [refresh]);

  const saveReEnquiry = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!leadId || !intake.trim() || saving) return;
    setSaving(true);
    try {
      await createReEnquiry(leadId, { intake, reason, createdBy: profile?.fullName || "Staff member" });
      setIntake(""); setReason("");
      await refresh();
      toast({ title: "Re-enquiry recorded", description: "The intake history is saved to this lead." });
    } catch (error) {
      toast({ variant: "destructive", title: "Could not save re-enquiry", description: error instanceof Error ? error.message : "Please try again." });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <h3 className="border-b border-border/50 pb-2 text-lg font-black text-foreground">Historical Re-enquiries</h3>
      <form onSubmit={saveReEnquiry} className="space-y-3 rounded-2xl bg-muted/20 p-4">
        <Input required value={intake} onChange={(event) => setIntake(event.target.value)} placeholder="Intake (e.g. September 2027)" className="rounded-xl bg-background" />
        <Textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason or context (optional)" rows={2} className="rounded-xl bg-background" />
        <Button type="submit" size="sm" disabled={!leadId || !intake.trim() || saving} className="rounded-full"><History className="mr-2 size-4" />{saving ? "Saving…" : "Record re-enquiry"}</Button>
      </form>
      {loading ? <p className="py-6 text-center text-sm text-muted-foreground">Loading re-enquiry history…</p> : failed ? (
        <div className="space-y-3"><ProfileEmptyState>Re-enquiry history could not be loaded.</ProfileEmptyState><Button variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Retry</Button></div>
      ) : items.length === 0 ? <ProfileEmptyState>No re-enquiries have been recorded for this lead.</ProfileEmptyState> : (
        <div className="space-y-3">{items.map((item) => <article key={item.id} className="space-y-1 rounded-2xl bg-muted/30 p-4">
          <div className="flex flex-wrap justify-between gap-2"><span className="text-sm font-semibold text-foreground">{item.intake}</span><span className="text-xs text-muted-foreground">{formatDate(item.createdAt)} · {item.createdBy}</span></div>
          {item.reason && <p className="text-sm text-muted-foreground">{item.reason}</p>}
        </article>)}</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 12. OtherServicesTab
// ─────────────────────────────────────────────────────────────────────────────
export function OtherServicesTab({ leadId }: { leadId: string | undefined }) {
  const { requests, loading, error, refresh } = useServiceRequests(leadId);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Auxiliary Student Services</h3>
      {loading ? <div className="py-8 text-center text-sm text-muted-foreground">Loading service requests…</div> : error ? (
        <div className="space-y-3"><ProfileEmptyState>Could not load service requests for this linked student.</ProfileEmptyState><Button variant="outline" size="sm" onClick={() => void refresh()} className="rounded-full">Retry</Button></div>
      ) : requests.length === 0 ? (
        <ProfileEmptyState>{leadId ? "No service requests are recorded for this linked student." : "Save and convert this lead before linking service requests."}</ProfileEmptyState>
      ) : <div className="space-y-3">
        {requests.map((request) => (
          <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted/30 p-4">
            <div><p className="text-sm font-semibold text-foreground">{request.type}</p><p className="mt-1 text-xs text-muted-foreground">Updated {formatDate(request.updatedAt)}</p></div>
            <Badge variant="outline" className="rounded-full capitalize">{request.status}</Badge>
          </div>
        ))}
      </div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 13. ActivityLogTab
// ─────────────────────────────────────────────────────────────────────────────
export function ActivityLogTab({ lead }: { lead: Lead }) {
  const parse = (value: unknown) => {
    if (typeof value !== "string" && typeof value !== "number") return undefined;
    const time = new Date(value).getTime();
    return Number.isFinite(time) ? time : undefined;
  };
  const createdAt = parse(lead.createdAt);
  const updatedAt = parse(lead.updatedAt);
  const records = [
    ...(createdAt ? [{ id: "created", label: "Lead created", timestamp: createdAt, detail: lead.createdByName || lead.createdBy ? `Created by ${lead.createdByName || lead.createdBy}` : "Lead record created" }] : []),
    ...(updatedAt && (!createdAt || updatedAt > createdAt) ? [{ id: "updated", label: "Lead record updated", timestamp: updatedAt, detail: "The lead record was last modified at this time. Detailed audit events are not available for this update." }] : []),
  ].sort((a, b) => b.timestamp - a.timestamp);

  return <div className="space-y-6">
    <h3 className="border-b border-border/50 pb-2 text-lg font-black text-foreground">Lead Activity</h3>
    {records.length === 0 ? <ProfileEmptyState>No timestamped activity is available for this lead yet.</ProfileEmptyState> : <div className="space-y-3">{records.map((record) => <article key={record.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/30 p-4">
      <div><p className="text-sm font-semibold text-foreground">{record.label}</p><p className="mt-1 text-xs text-muted-foreground">{record.detail}</p></div><time className="text-xs text-muted-foreground">{new Date(record.timestamp).toLocaleString()}</time>
    </article>)}</div>}
  </div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// 14. InteractionLogsTab
// ─────────────────────────────────────────────────────────────────────────────
export function InteractionLogsTab({ leadId }: { leadId: string | undefined }) {
  const { messages, loading, refresh } = useMessages(leadId);
  return <div className="space-y-6">
    <div className="flex items-center justify-between border-b border-border/50 pb-2"><h3 className="text-lg font-black text-foreground">Message History</h3><Button variant="ghost" size="sm" onClick={() => void refresh()} className="rounded-full"><RefreshCw className="size-4" /></Button></div>
    {!leadId ? <ProfileEmptyState>Save this lead before loading its message history.</ProfileEmptyState> : loading ? <p className="py-6 text-center text-sm text-muted-foreground">Loading message history…</p> : messages.length === 0 ? (
      <ProfileEmptyState>{"No messages are recorded for this linked student. Messaging history is available after the lead is converted and linked to a student profile."}</ProfileEmptyState>
    ) : <div className="space-y-3">{messages.map((message) => <article key={message.id} className="space-y-2 rounded-2xl bg-muted/30 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><Badge variant="outline" className="rounded-full">{message.channel}</Badge><span className="text-xs font-medium text-muted-foreground">{message.senderName}</span></div><span className="text-xs text-muted-foreground">{new Date(message.timestamp).toLocaleString()}</span></div>
      <p className="whitespace-pre-wrap text-sm text-foreground">{message.text}</p><p className="text-right text-[11px] text-muted-foreground">{message.status}</p>
    </article>)}</div>}
  </div>;
}
