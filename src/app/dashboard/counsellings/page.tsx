"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Users, Calendar, CheckCircle2, BookOpen, Settings, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useCounsellingStore, CounsellingSession } from "@/store/useCounsellingStore";
import { BookSessionModal } from "@/components/modals/BookSessionModal";
import { SessionDetailsModal } from "@/components/modals/SessionDetailsModal";
import { useUIStore } from "@/store/useUIStore";
import { useAuth } from "@/context/AuthContext";
import { StudentCounsellingWorkspace } from "@/components/student-portal/StudentCounsellingWorkspace";
import { getStaffDisplayName, getStaffInitials, useCounselors, type CounselorRecord } from "@/hooks/useCounselors";
import { useLinkedPortalStudents } from "@/hooks/useLinkedPortalStudents";
import { PortalStudentPicker } from "@/components/student-portal/PortalStudentPicker";

// ── Status badge ──────────────────────────────────────────────────────────────
const statusConfig: Record<CounsellingSession["status"], { label: string; className: string; dot: string }> = {
  scheduled:  { label: "Scheduled",  className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",        dot: "bg-blue-500" },
  completed:  { label: "Completed",  className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",    dot: "bg-green-500" },
  "no-show":  { label: "No-Show",    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300", dot: "bg-orange-500" },
  cancelled:  { label: "Cancelled",  className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",            dot: "bg-red-500" },
};

function StatusBadge({ status }: { status: CounsellingSession["status"] }) {
  const cfg = statusConfig[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold", cfg.className)}>
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", cfg.dot)} />
      {cfg.label}
    </span>
  );
}

// ── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ icon: Icon, label, value, accent }: {
  icon: React.ElementType; label: string; value: number; accent: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border/40 rounded-[2rem] p-6 flex flex-col gap-3 shadow-sm"
    >
      <div className={cn("w-11 h-11 rounded-2xl flex items-center justify-center", accent)}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="text-4xl font-black tracking-tighter text-foreground mt-1">{value}</p>
      </div>
    </motion.div>
  );
}

// ── Counselor Card ───────────────────────────────────────────────────────────
function CounselorCard({
  user,
  sessionCount,
}: {
  user: CounselorRecord;
  sessionCount: number;
}) {
  const fullName = getStaffDisplayName(user);
  const initials = getStaffInitials(user);
  const active = true;
  const loadPct = Math.min((sessionCount / 10) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card border border-border/40 rounded-[2rem] p-6 flex flex-col items-center gap-4 shadow-sm hover:shadow-md hover:border-primary/20 transition-all"
    >
      {/* Avatar */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 text-primary font-black text-2xl flex items-center justify-center shadow-inner ring-4 ring-primary/10">
          {initials}
        </div>
        {/* Online dot */}
        <span className={cn(
          "absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full border-2 border-card",
          active ? "bg-green-500" : "bg-muted-foreground/30"
        )} />
      </div>

      {/* Info */}
      <div className="text-center space-y-1.5 w-full">
        <h3 className="font-black text-foreground text-base tracking-tight truncate">{fullName}</h3>
        <p className="text-xs text-muted-foreground truncate">{user.email || "No email"}</p>
        <span className="inline-block bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full px-3 py-1 capitalize">
          {user.role || "Staff"}
        </span>
      </div>

      {/* Session load bar */}
      <div className="w-full space-y-1.5">
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Sessions</span>
          <span className="text-xs font-black text-foreground">
            {sessionCount}<span className="text-muted-foreground font-normal">/10</span>
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted/60 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${loadPct}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={cn(
              "h-full rounded-full",
              loadPct > 80 ? "bg-rose-500" : loadPct > 50 ? "bg-amber-500" : "bg-primary"
            )}
          />
        </div>
      </div>
    </motion.div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function CounsellingManagementPage() {
  const { trustedIdentity } = useAuth();
  const { linkedStudents, student: studentRecord, selectedStudentId, setSelectedStudentId, loading: studentsLoading } = useLinkedPortalStudents();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";
  const { counselors, isLoading: isLoadingUsers } = useCounselors();
  const { sessions } = useCounsellingStore();
  const loadSessions = useCounsellingStore((state) => state.loadSessions);
  const openModal = useUIStore((s) => s.openModal);

  const [isBookOpen, setIsBookOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<CounsellingSession | null>(null);

  useEffect(() => {
    if (!isPortalUser) void loadSessions(trustedIdentity);
  }, [isPortalUser, loadSessions, trustedIdentity]);

  if (isPortalUser) {
    if (studentsLoading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;
    return studentRecord
      ? <div className="space-y-4"><PortalStudentPicker students={linkedStudents} value={selectedStudentId} onChange={setSelectedStudentId} /><StudentCounsellingWorkspace student={studentRecord} /></div>
      : <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><Calendar className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Student profile not linked</h1><p className="mt-2 text-sm text-slate-600">Your sign-in email is not linked to a student record yet. Please contact your adviser.</p></div>;
  }

  // KPI derived values
  const upcoming  = sessions.filter((s) => s.status === "scheduled").length;
  const completed = sessions.filter((s) => s.status === "completed").length;

  const getCounselorName = (id: string) => {
    const user = counselors.find((item) => item.id === id);
    return user ? getStaffDisplayName(user) : "Unassigned";
  };

  const sessionCountForUser = (userId: string) =>
    sessions.filter((s) => s.counselorId === userId && s.status === "scheduled").length;

  return (
    <div className="p-4 md:p-8 space-y-8">

      {/* ── Page Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Counselling Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Schedule, track, and log student counselling sessions.
          </p>
        </div>
        <Button
          onClick={() => setIsBookOpen(true)}
          className="rounded-full shadow-md gap-2 pl-4 pr-5 h-11 bg-primary text-primary-foreground font-medium"
        >
          <Plus className="w-5 h-5" />
          Book Session
        </Button>
      </div>

      {/* ── KPI Bento Row ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard icon={Calendar}     label="Upcoming Sessions"  value={upcoming}          accent="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
        <KpiCard icon={CheckCircle2} label="Completed Sessions" value={completed}         accent="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
        <KpiCard icon={Users}        label="Active Staff"       value={counselors.length} accent="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
      </div>

      {/* ── Main Tabs ── */}
      <Tabs defaultValue="sessions" className="space-y-6">
        <TabsList className="h-12 bg-muted/50 rounded-full p-1 gap-1">
          <TabsTrigger value="sessions"   className="rounded-full px-6 text-sm font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
            Sessions
          </TabsTrigger>
          <TabsTrigger value="counselors" className="rounded-full px-6 text-sm font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
            Staff Directory ({isLoadingUsers ? "..." : counselors.length})
          </TabsTrigger>
        </TabsList>

        {/* ════ Tab 1: Sessions Pill Grid ════ */}
        <TabsContent value="sessions" className="space-y-0 mt-0">
          {/* Header Pills */}
          <div className="grid grid-cols-[2.5fr_2fr_1.5fr_1.5fr_1fr] gap-3 items-center px-4 mb-3">
            {["Student", "Counselor", "Date / Time", "Topic", "Status"].map((label) => (
              <div
                key={label}
                className="bg-muted/60 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full px-4 py-2 text-center shadow-sm border border-border/30"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Rows */}
          {sessions.length === 0 ? (
            <div className="flex justify-center py-16">
              <div className="bg-card border border-border/40 rounded-[2rem] shadow-lg p-10 flex flex-col items-center gap-4 max-w-sm w-full text-center">
                <div className="w-16 h-16 rounded-full bg-muted/60 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-muted-foreground/40" />
                </div>
                <div>
                  <p className="font-bold text-foreground">No sessions yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Book your first counselling session to get started.</p>
                </div>
                <Button
                  onClick={() => setIsBookOpen(true)}
                  className="rounded-full mt-1 gap-2 px-6 h-10 bg-primary text-primary-foreground shadow-md"
                >
                  <Plus className="w-4 h-4" /> Book Session
                </Button>
              </div>
            </div>
          ) : (
            <AnimatePresence>
              <div className="space-y-2.5">
                {sessions.map((session, i) => (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => setSelectedSession(session)}
                    className="grid grid-cols-[2.5fr_2fr_1.5fr_1.5fr_1fr] gap-3 items-center p-4 rounded-[1.75rem] border border-border/30 bg-card shadow-sm hover:shadow-md hover:bg-muted/30 hover:border-border/60 transition-all duration-200 cursor-pointer group"
                  >
                    {/* Student */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-black text-[11px] flex items-center justify-center shrink-0">
                        {session.studentName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-foreground truncate">{session.studentName}</span>
                    </div>

                    {/* Counselor */}
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-muted/80 text-muted-foreground font-black text-[9px] flex items-center justify-center shrink-0">
                        {getCounselorName(session.counselorId).split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-xs text-muted-foreground font-medium truncate">{getCounselorName(session.counselorId)}</span>
                    </div>

                    {/* Date / Time */}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-foreground">{session.date}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{session.time}</div>
                    </div>

                    {/* Topic */}
                    <div className="text-xs text-muted-foreground font-medium truncate">{session.topic}</div>

                    {/* Status */}
                    <StatusBadge status={session.status} />
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}

          {sessions.length > 0 && (
            <p className="text-xs text-muted-foreground text-right mt-3">
              {sessions.length} session{sessions.length !== 1 ? "s" : ""}
            </p>
          )}
        </TabsContent>

        {/* ════ Tab 2: Staff Directory ════ */}
        <TabsContent value="counselors" className="mt-0">
          {isLoadingUsers ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm font-medium">Loading staff members from database...</p>
            </div>
          ) : counselors.length === 0 ? (
            <div className="flex justify-center py-16">
              <div className="bg-card border border-border/40 rounded-[2rem] shadow-lg p-10 flex flex-col items-center gap-4 max-w-sm w-full text-center">
                <div className="w-16 h-16 rounded-full bg-muted/60 flex items-center justify-center">
                  <Users className="w-8 h-8 text-muted-foreground/40" />
                </div>
                <div>
                  <p className="font-bold text-foreground">No active staff found</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Go to Settings → User Management to add staff members.
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => openModal("user-management")}
                  className="rounded-full mt-1 gap-2 px-6 h-10 font-bold border-border/50"
                >
                  <Settings className="w-4 h-4" /> Manage Users
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {counselors.map((user) => (
                <CounselorCard
                  key={user.id}
                  user={user}
                  sessionCount={sessionCountForUser(user.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ── Modals ── */}
      <BookSessionModal isOpen={isBookOpen} onClose={() => setIsBookOpen(false)} />
      {selectedSession && (
        <SessionDetailsModal
          isOpen={!!selectedSession}
          onClose={() => setSelectedSession(null)}
          session={selectedSession}
        />
      )}
    </div>
  );
}
