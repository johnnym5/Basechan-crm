"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import * as LeadActions from "@/actions/lead-modules";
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
export function StudentInfoTab({ lead, onUpdate }: { lead: Lead; onUpdate?: (d: Partial<Lead>) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const { register, handleSubmit } = useForm<Lead>({ defaultValues: lead });

  const onSubmit = (data: Lead) => {
    onUpdate?.(data);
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
                /* View Mode Full-Bleed Bento Grid */
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
                  {/* Bento Card 1: Personal */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2 border-b border-border/40 pb-2">
                      <User className="w-4 h-4" /> Personal Identity
                    </h4>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Full Name</span>
                        <span className="font-bold text-foreground">{fullName}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Email Address</span>
                        <span className="font-bold text-foreground">{lead.email || "—"}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Phone / Mobile</span>
                        <span className="font-bold text-foreground">{lead.phone || lead.mobile || "—"}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Gender</span>
                        <span className="font-bold text-foreground">{lead.gender || "—"}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Country of Origin</span>
                        <span className="font-bold text-foreground">{lead.country || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-semibold">City</span>
                        <span className="font-bold text-foreground">{lead.city || "—"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bento Card 2: Academic */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2 border-b border-border/40 pb-2">
                      <GraduationCap className="w-4 h-4" /> Academic Profile
                    </h4>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Highest Education</span>
                        <span className="font-bold text-foreground">{lead.highestEducation || "—"}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Area of Interest</span>
                        <span className="font-bold text-foreground">{lead.areaOfInterest || "—"}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Test Score</span>
                        <span className="font-bold text-foreground">{lead.testScore || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-semibold">Destination Country</span>
                        <span className="font-bold text-foreground">{lead.destinationCountry || "—"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bento Card 3: Marketing */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2 border-b border-border/40 pb-2">
                      <Share2 className="w-4 h-4" /> Marketing Attribution
                    </h4>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Lead Source</span>
                        <Badge variant="outline" className="rounded-full text-[10px] bg-primary/10 text-primary border-primary/20">
                          {lead.source || lead.leadSource || "Direct"}
                        </Badge>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">UTM Source</span>
                        <span className="font-bold text-foreground">{lead.utmSource || "—"}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">UTM Medium</span>
                        <span className="font-bold text-foreground">{lead.utmMedium || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-semibold">UTM Campaign</span>
                        <span className="font-bold text-foreground">{lead.utmCampaign || "—"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bento Card 4: System */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2 border-b border-border/40 pb-2">
                      <Clock className="w-4 h-4" /> System &amp; Status
                    </h4>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Pipeline Stage</span>
                        <Badge variant="outline" className="rounded-full text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          {lead.status || "New"}
                        </Badge>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Created Date</span>
                        <span className="font-bold text-foreground">{lead.createdAt || "System Record"}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground font-semibold block mb-1">Comments</span>
                        <p className="text-xs text-foreground bg-background/60 p-3 rounded-xl border border-border/40">
                          {lead.comments || lead.additionalComments || "No notes added."}
                        </p>
                      </div>
                    </div>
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
export function AdmissionsProfileTab({ application }: { application?: any }) {
  const [isEditing, setIsEditing] = useState(false);
  const { register, handleSubmit } = useForm({
    defaultValues: application || {
      university: "University of Manchester",
      campus: "Main Campus, UK",
      program: "MSc Data Science & AI",
      studyLevel: "Master's Degree",
      intake: "September 2026",
      status: "Under Review",
      appId: "APP-94820",
      submittedDate: "2026-07-15",
      scholarship: "Partial Scholarship Granted (25%)",
    },
  });

  const onSubmit = (data: any) => {
    setIsEditing(false);
    toast({ title: "Application Updated", description: "Application details saved." });
  };

  const appData = application || {
    university: "University of Manchester",
    campus: "Main Campus, UK",
    program: "MSc Data Science & AI",
    studyLevel: "Master's Degree",
    intake: "September 2026",
    status: "Under Review",
    appId: "APP-94820",
    submittedDate: "2026-07-15",
    scholarship: "Partial Scholarship Granted (25%)",
  };

  return (
    <div className="w-full h-full flex flex-col relative overflow-hidden bg-background">
      <form id="admissions-profile-form" onSubmit={handleSubmit(onSubmit)} className="w-full h-full flex flex-col overflow-hidden">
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
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 w-full">
                  <div className="xl:col-span-2 bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2">
                      <Building2 className="w-4 h-4" /> Institution &amp; Program
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <MaterialFilledInput label="University Name" {...register("university")} />
                      <MaterialFilledInput label="Campus Location" {...register("campus")} />
                      <MaterialFilledInput label="Program Name" {...register("program")} />
                      <MaterialFilledInput label="Study Level" {...register("studyLevel")} />
                      <MaterialFilledInput label="Intake Period" {...register("intake")} />
                    </div>
                  </div>

                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2">
                      <CheckSquare className="w-4 h-4" /> Application Status
                    </h4>
                    <div className="space-y-4">
                      <MaterialFilledInput label="Status" {...register("status")} />
                      <MaterialFilledInput label="Scholarship Details" {...register("scholarship")} />
                    </div>
                  </div>
                </div>
              ) : (
                /* View Mode Bento Grid */
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 w-full">
                  {/* Card 1: Institution Details (Span 2) */}
                  <div className="xl:col-span-2 bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <div className="flex items-center gap-4 border-b border-border/40 pb-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-foreground">{appData.university}</h4>
                        <p className="text-xs text-muted-foreground">{appData.campus}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Program Name</span>
                        <span className="font-bold text-foreground">{appData.program}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Study Level</span>
                        <span className="font-bold text-foreground">{appData.studyLevel}</span>
                      </div>
                      <div className="flex justify-between border-b border-muted/30 pb-2">
                        <span className="text-muted-foreground font-semibold">Intake Period</span>
                        <span className="font-bold text-foreground">{appData.intake}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Application Status (Span 1) */}
                  <div className="bg-surface-variant/50 dark:bg-muted/20 border border-border/40 rounded-[2rem] p-6 shadow-sm flex flex-col gap-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2 border-b border-border/40 pb-2">
                      <Layers className="w-4 h-4" /> Application Status
                    </h4>
                    <div className="space-y-4">
                      <div className="flex flex-col items-center justify-center p-4 bg-background/60 rounded-2xl border border-border/40">
                        <Badge variant="outline" className="rounded-full text-xs font-black px-4 py-1 uppercase bg-primary/10 text-primary border-primary/20">
                          {appData.status}
                        </Badge>
                        <p className="text-[10px] text-muted-foreground mt-2">ID: {appData.appId}</p>
                      </div>
                      <div className="text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Submitted:</span>
                          <span className="font-bold">{appData.submittedDate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Scholarship:</span>
                          <span className="font-bold text-emerald-600">{appData.scholarship}</span>
                        </div>
                      </div>
                    </div>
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
                Save Application Changes
              </Button>
            </>
          ) : (
            <Button type="button" onClick={() => setIsEditing(true)} className="rounded-full px-7 font-black text-xs bg-primary text-primary-foreground shadow-lg">
              <Pencil className="w-3.5 h-3.5 mr-2" /> Edit Application
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. TimelineTab
// ─────────────────────────────────────────────────────────────────────────────
export function TimelineTab({ leadId }: { leadId?: string }) {
  const events = [
    { title: "Lead Created", date: "2026-07-20 10:15 AM", type: "system", desc: "Profile added via web intake form." },
    { title: "Contact Attempted", date: "2026-07-21 02:30 PM", type: "call", desc: "Counselor initiated phone call. Left voicemail." },
    { title: "Status Changed to Qualified", date: "2026-07-22 09:00 AM", type: "status", desc: "Documents verified by Admissions team." },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Activity Timeline</h3>
      <div className="relative pl-6 border-l-2 border-primary/30 space-y-6">
        {events.map((e, idx) => (
          <div key={idx} className="relative group">
            <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-primary ring-4 ring-background" />
            <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-foreground">{e.title}</span>
                <span className="text-[10px] text-muted-foreground font-semibold">{e.date}</span>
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
export function AssignedStaffTab() {
  const [firestoreUsers, setFirestoreUsers] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [search, setSearch] = useState("");
  const [assignedStaffIds, setAssignedStaffIds] = useState<string[]>([]);

  // ── Load real users directly from Firestore ────────────────────────────────
  useEffect(() => {
    setIsLoadingUsers(true);
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const users = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setFirestoreUsers(users);
        setIsLoadingUsers(false);
      },
      (err) => {
        console.error("[AssignedStaffTab] Firestore error:", err);
        setIsLoadingUsers(false);
      }
    );
    return () => unsub();
  }, []);

  const activeStaff = useMemo(() => {
    return firestoreUsers.filter((u) => u.isActive === true || u.status === "Active" || u.status === "active");
  }, [firestoreUsers]);

  const filteredStaff = useMemo(() => {
    if (!search.trim()) return activeStaff;
    const q = search.toLowerCase();
    return activeStaff.filter(
      (u) =>
        (u.name ?? u.fullName ?? `${u.firstName ?? ""} ${u.lastName ?? ""}`).toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q) ||
        (u.role ?? "").toLowerCase().includes(q)
    );
  }, [activeStaff, search]);

  const toggleAssign = (user: any) => {
    const isAssigned = assignedStaffIds.includes(user.id);
    const name = user.name ?? user.fullName ?? `${user.firstName ?? ""} ${user.lastName ?? ""}` || user.email;
    if (isAssigned) {
      setAssignedStaffIds((prev) => prev.filter((id) => id !== user.id));
      toast({ title: "Staff Unassigned", description: `${name} unassigned.` });
    } else {
      setAssignedStaffIds((prev) => [...prev, user.id]);
      toast({ title: "Staff Assigned", description: `${name} assigned to lead.` });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border/50">
        <h3 className="text-lg font-black text-foreground">Assigned Staff & Counselors</h3>
        <Badge variant="secondary" className="rounded-full px-3 py-1 font-bold text-xs">
          {assignedStaffIds.length} Assigned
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
            const isAssigned = assignedStaffIds.includes(u.id);
            const name = u.name ?? u.fullName ?? `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.email || "Unknown";
            const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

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
                  onClick={() => toggleAssign(u)}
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
export function ReminderTab({ leadId = "default-lead-id" }: { leadId?: string }) {
  const [reminders, setReminders] = useState<import("@/actions/lead-modules").ReminderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [note, setNote] = useState("");
  const [date, setDate] = useState("");

  const loadReminders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await import("@/actions/lead-modules").then(m => m.getReminders(leadId));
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
    if (!note.trim() || !date) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Please enter note and date." });
      return;
    }

    try {
      setIsSubmitting(true);
      const newRem = await import("@/actions/lead-modules").then(m => m.createReminder(leadId, { note, date }));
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
    try {
      // Optimistic update
      setReminders(prev => prev.map(r => r.id === id ? { ...r, status: currentStatus === "Pending" ? "Completed" : "Pending" } : r));
      await import("@/actions/lead-modules").then(m => m.toggleReminderStatus(id, currentStatus, leadId));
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
          <Button type="submit" disabled={isSubmitting} className="rounded-full bg-primary text-primary-foreground font-bold text-xs px-5">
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
export function NotesTab({ leadId = "default-lead-id" }: { leadId?: string }) {
  const [notes, setNotes] = useState<import("@/actions/lead-modules").NoteItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [text, setText] = useState("");

  const loadNotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await import("@/actions/lead-modules").then(m => m.getNotes(leadId));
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
      const newNote = await import("@/actions/lead-modules").then(m => m.createNote(leadId, text));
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
export function ShortlistedCoursesTab() {
  const [courses, setCourses] = useState([
    { id: "1", uni: "University of Manchester", course: "MSc Data Science", country: "United Kingdom", status: "Under Review" },
    { id: "2", uni: "University of Toronto", course: "BSc Computer Science", country: "Canada", status: "Shortlisted" },
  ]);
  const [uni, setUni] = useState("");
  const [prog, setProg] = useState("");

  const handleAdd = () => {
    if (!uni || !prog) return;
    setCourses([...courses, { id: Date.now().toString(), uni, course: prog, country: "Global", status: "Shortlisted" }]);
    setUni(""); setProg("");
    toast({ title: "Course Shortlisted", description: `${prog} added.` });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Shortlisted Programs</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input placeholder="University name…" value={uni} onChange={e => setUni(e.target.value)} className="rounded-xl bg-surface-variant/80 text-xs" />
        <Input placeholder="Program / Degree…" value={prog} onChange={e => setProg(e.target.value)} className="rounded-xl bg-surface-variant/80 text-xs" />
      </div>
      <Button onClick={handleAdd} className="rounded-full bg-primary text-primary-foreground font-bold text-xs px-5">
        Add Program
      </Button>

      <div className="space-y-3">
        {courses.map(c => (
          <div key={c.id} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/40">
            <div>
              <p className="text-xs font-black text-foreground">{c.course}</p>
              <p className="text-[10px] text-muted-foreground">{c.uni} • {c.country}</p>
            </div>
            <Badge variant="outline" className="rounded-full text-[10px] bg-primary/10 text-primary border-primary/20">
              {c.status}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. PaymentsTab
// ─────────────────────────────────────────────────────────────────────────────
export function PaymentsTab() {
  const ledger = [
    { id: "INV-101", desc: "Counseling & Service Deposit", amount: "$500.00", date: "2026-07-15", status: "Paid" },
    { id: "INV-102", desc: "Visa Filing & Translation Fee", amount: "$350.00", date: "2026-07-28", status: "Pending" },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Financial Ledger</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-[10px] font-black uppercase text-emerald-600">Total Paid</p>
          <p className="text-xl font-black text-foreground">$500.00</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <p className="text-[10px] font-black uppercase text-amber-600">Amount Due</p>
          <p className="text-xl font-black text-foreground">$350.00</p>
        </div>
      </div>

      <div className="space-y-3">
        {ledger.map(i => (
          <div key={i.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/30 border border-border/40">
            <div>
              <p className="text-xs font-bold text-foreground">{i.desc}</p>
              <p className="text-[10px] text-muted-foreground">{i.id} • Due {i.date}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-black text-foreground">{i.amount}</span>
              <Badge variant="outline" className={cn("rounded-full text-[10px]", i.status === "Paid" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600")}>
                {i.status}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. CounsellingTab
// ─────────────────────────────────────────────────────────────────────────────
export function CounsellingTab() {
  const [sessions, setSessions] = useState([
    { id: "1", date: "2026-07-20", counselor: "Sarah Jenkins", outcome: "Course Selection Confirmed", notes: "Reviewed admission requirements for UK universities." },
  ]);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Counselling Sessions</h3>
      <div className="space-y-3">
        {sessions.map(s => (
          <div key={s.id} className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-foreground">{s.outcome}</span>
              <span className="text-[10px] text-muted-foreground">{s.date}</span>
            </div>
            <p className="text-[10px] text-primary font-bold">Counselor: {s.counselor}</p>
            <p className="text-xs text-muted-foreground">{s.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. DocumentsTab
// ─────────────────────────────────────────────────────────────────────────────
export function DocumentsTab({ leadId = "default-lead-id" }: { leadId?: string }) {
  const [docs, setDocs] = useState<import("@/actions/lead-modules").DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await import("@/actions/lead-modules").then(m => m.getDocuments(leadId));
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

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("name", file.name);

      const newDoc = await import("@/actions/lead-modules").then(m => m.uploadDocument(leadId, formData));
      setDocs(prev => [newDoc, ...prev]);
      toast({ title: "Document Uploaded", description: `${file.name} attached.` });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload document." });
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleUpdateStatus = async (docId: string, status: "Approved" | "Pending" | "Rejected") => {
    try {
      setDocs(prev => prev.map(d => d.id === docId ? { ...d, status } : d));
      await import("@/actions/lead-modules").then(m => m.updateDocumentStatus(docId, status, leadId));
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
          {isUploading ? "Uploading file..." : "Click to upload lead verification documents"}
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
export function PhoneCallRecordsTab() {
  const calls = [
    { id: "1", duration: "12 mins", outcome: "Connected - Interested", date: "2026-07-21 11:30 AM", notes: "Discussed budget requirements and intake preference." },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Phone Call Logs</h3>
      <div className="space-y-3">
        {calls.map(c => (
          <div key={c.id} className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-foreground">{c.outcome} ({c.duration})</span>
              <span className="text-[10px] text-muted-foreground">{c.date}</span>
            </div>
            <p className="text-xs text-muted-foreground">{c.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 11. ReEnquiriesTab
// ─────────────────────────────────────────────────────────────────────────────
export function ReEnquiriesTab() {
  const history = [
    { intake: "Fall 2025 Intake", status: "Deferred", date: "2025-08-10", notes: "Deferred due to passport renewal delays." },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Historical Re-enquiries</h3>
      <div className="space-y-3">
        {history.map((h, i) => (
          <div key={i} className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-foreground">{h.intake}</span>
              <span className="text-[10px] text-muted-foreground">{h.date}</span>
            </div>
            <p className="text-xs text-muted-foreground">{h.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 12. OtherServicesTab
// ─────────────────────────────────────────────────────────────────────────────
export function OtherServicesTab() {
  const services = [
    { title: "Visa Processing Assistance", status: "In Progress" },
    { title: "Flight Ticketing & Logistics", status: "Not Started" },
    { title: "Student Accommodation Booking", status: "Completed" },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Auxiliary Student Services</h3>
      <div className="space-y-3">
        {services.map((s, i) => (
          <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/40">
            <span className="text-xs font-bold text-foreground">{s.title}</span>
            <Badge variant="outline" className="rounded-full text-[10px] bg-primary/10 text-primary border-primary/20">
              {s.status}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 13. ActivityLogTab
// ─────────────────────────────────────────────────────────────────────────────
export function ActivityLogTab() {
  const logs = [
    { action: "UPDATE_STATUS", user: "Admin User", timestamp: "2026-07-22 09:12:00" },
    { action: "ASSIGN_COUNSELOR", user: "Admin User", timestamp: "2026-07-21 14:00:00" },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Audit Activity Log</h3>
      <div className="space-y-2">
        {logs.map((l, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/20 text-xs font-mono">
            <span className="text-primary font-bold">{l.action}</span>
            <span className="text-muted-foreground">{l.user} • {l.timestamp}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 14. InteractionLogsTab
// ─────────────────────────────────────────────────────────────────────────────
export function InteractionLogsTab() {
  const msgs = [
    { type: "WhatsApp", title: "Welcome & Document Checklist Sent", date: "2026-07-20 10:16 AM" },
    { type: "Email", title: "Automated Follow-up: UK September Intake", date: "2026-07-21 09:00 AM" },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-foreground pb-2 border-b border-border/50">Automated Communications</h3>
      <div className="space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/30 border border-border/40">
            <div>
              <p className="text-xs font-bold text-foreground">{m.title}</p>
              <p className="text-[10px] text-muted-foreground">{m.type} • {m.date}</p>
            </div>
            <Send className="w-4 h-4 text-primary" />
          </div>
        ))}
      </div>
    </div>
  );
}
