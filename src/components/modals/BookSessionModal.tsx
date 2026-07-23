"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, CalendarDays, Clock, BookOpen, User, Loader2 } from "lucide-react";
import { useCounsellingStore } from "@/store/useCounsellingStore";
import { useToast } from "@/hooks/use-toast";

interface BookSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FirestoreUser {
  id: string;
  name?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  status?: string;
}

// Roles that can act as counselors
const COUNSELOR_ROLES = ["counselor", "agent", "manager", "admin", "super admin", "staff", "operations"];

function getUserDisplayName(u: FirestoreUser): string {
  return u.name ?? u.fullName ?? `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.email || "Unknown";
}

function getUserInitials(u: FirestoreUser): string {
  const name = getUserDisplayName(u);
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function isUserActive(u: FirestoreUser): boolean {
  return u.isActive === true || u.status === "Active" || u.status === "active";
}

export function BookSessionModal({ isOpen, onClose }: BookSessionModalProps) {
  const { bookSession } = useCounsellingStore();
  const { toast } = useToast();

  const [firestoreUsers, setFirestoreUsers] = useState<FirestoreUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  const [studentName, setStudentName] = useState("");
  const [counselorId, setCounselorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [topic, setTopic] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Load real users from Firestore ────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    setIsLoadingUsers(true);
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setFirestoreUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreUser)));
        setIsLoadingUsers(false);
      },
      (err) => {
        console.error("[BookSession] Firestore error:", err);
        setIsLoadingUsers(false);
      }
    );
    return () => unsub();
  }, [isOpen]);

  // Active users with counselor-capable roles
  const availableCounselors = firestoreUsers.filter(
    (u) => isUserActive(u) && COUNSELOR_ROLES.includes((u.role ?? "").toLowerCase())
  );

  const reset = () => {
    setStudentName("");
    setCounselorId("");
    setDate("");
    setTime("");
    setTopic("");
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async () => {
    if (!studentName.trim() || !counselorId || !date || !time || !topic.trim()) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Please fill in all required fields." });
      return;
    }

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));

    const selectedCounselor = availableCounselors.find((u) => u.id === counselorId);
    const counselorDisplayName = selectedCounselor ? getUserDisplayName(selectedCounselor) : "the selected counselor";

    bookSession({
      studentName: studentName.trim(),
      counselorId,
      date,
      time,
      topic: topic.trim(),
      status: "scheduled",
      outcomeNotes: "",
    });

    toast({ title: "Session Booked", description: `Session for ${studentName.trim()} with ${counselorDisplayName} has been scheduled.` });
    setIsSubmitting(false);
    handleClose();
  };

  const timeSlots = [
    "08:00 AM","08:30 AM","09:00 AM","09:30 AM","10:00 AM","10:30 AM",
    "11:00 AM","11:30 AM","12:00 PM","12:30 PM","01:00 PM","01:30 PM",
    "02:00 PM","02:30 PM","03:00 PM","03:30 PM","04:00 PM","04:30 PM","05:00 PM",
  ];

  const today = new Date().toISOString().split("T")[0];

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="flex flex-col max-h-[90vh] w-full max-w-lg rounded-[2.5rem] bg-background p-0 overflow-hidden border-none shadow-2xl [&>button]:hidden">
        <DialogTitle className="sr-only">Book a Counselling Session</DialogTitle>

        {/* Header */}
        <div className="bg-muted/40 rounded-[2rem] m-3 p-5 flex items-center justify-between border border-border/30">
          <div>
            <h2 className="text-xl font-black tracking-tight text-foreground">Book a Session</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Schedule a new counselling appointment</p>
          </div>
          <button
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-background border border-border/40 flex items-center justify-center hover:bg-destructive/10 hover:text-destructive transition-colors shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-5">

          {/* Student Name */}
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <User className="w-3 h-3" /> Student Name
            </Label>
            <Input
              placeholder="e.g. Amara Osei"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="h-12 rounded-2xl bg-muted/40 border-border/40 font-medium focus:bg-background transition-colors"
            />
          </div>

          {/* Counselor — from Firestore */}
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <BookOpen className="w-3 h-3" /> Assign Counselor
            </Label>
            {isLoadingUsers ? (
              <div className="h-12 rounded-2xl bg-muted/40 border border-border/40 flex items-center gap-2 px-4 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading staff...
              </div>
            ) : availableCounselors.length === 0 ? (
              <div className="h-12 rounded-2xl bg-muted/40 border border-border/40 flex items-center px-4 text-sm text-muted-foreground">
                No active counselors found in User Management.
              </div>
            ) : (
              <Select value={counselorId} onValueChange={setCounselorId}>
                <SelectTrigger className="h-12 rounded-2xl bg-muted/40 border-border/40 font-medium">
                  <SelectValue placeholder="Select a counselor..." />
                </SelectTrigger>
                <SelectContent className="rounded-2xl max-h-64">
                  {availableCounselors.map((u) => (
                    <SelectItem key={u.id} value={u.id} className="rounded-xl">
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-black text-[10px] flex items-center justify-center shrink-0">
                          {getUserInitials(u)}
                        </div>
                        <span className="font-medium">{getUserDisplayName(u)}</span>
                        <span className="text-xs text-muted-foreground capitalize">· {u.role}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CalendarDays className="w-3 h-3" /> Date
              </Label>
              <Input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-12 rounded-2xl bg-muted/40 border-border/40 font-medium focus:bg-background transition-colors"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Time
              </Label>
              <Select value={time} onValueChange={setTime}>
                <SelectTrigger className="h-12 rounded-2xl bg-muted/40 border-border/40 font-medium">
                  <SelectValue placeholder="Select time..." />
                </SelectTrigger>
                <SelectContent className="rounded-2xl max-h-52">
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot} className="rounded-xl font-mono text-sm">
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Topic */}
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Topic / Agenda
            </Label>
            <Input
              placeholder="e.g. University shortlist review, visa documents..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="h-12 rounded-2xl bg-muted/40 border-border/40 font-medium focus:bg-background transition-colors"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 pt-2 flex items-center gap-3">
          <Button variant="ghost" onClick={handleClose} className="flex-1 h-12 rounded-full font-bold text-muted-foreground hover:bg-muted">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || isLoadingUsers || availableCounselors.length === 0}
            className="flex-1 h-12 rounded-full font-bold bg-primary text-primary-foreground shadow-md hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            {isSubmitting ? "Booking…" : "Confirm Booking"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
