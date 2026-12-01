"use client";

import { useState, useEffect } from "react";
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
import { useStudents } from "@/hooks/useStudents";
import { getStaffDisplayName, getStaffInitials, useCounselors } from "@/hooks/useCounselors";
import { useAuth } from "@/context/AuthContext";

interface BookSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BookSessionModal({ isOpen, onClose }: BookSessionModalProps) {
  const { bookSession } = useCounsellingStore();
  const { toast } = useToast();
  const { students } = useStudents();
  const { trustedIdentity } = useAuth();
  const { counselors: availableCounselors, isLoading: isLoadingUsers } = useCounselors();

  const [studentId, setStudentId] = useState("");
  const [counselorId, setCounselorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [topic, setTopic] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && availableCounselors.length === 1) setCounselorId(availableCounselors[0].id);
  }, [availableCounselors, isOpen]);

  const reset = () => {
    setStudentId("");
    setCounselorId("");
    setDate("");
    setTime("");
    setTopic("");
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async () => {
    const selectedStudent = students.find((student) => student.id === studentId);
    if (!selectedStudent || !counselorId || !date || !time || !topic.trim()) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Please fill in all required fields." });
      return;
    }

    setIsSubmitting(true);

    const selectedCounselor = availableCounselors.find((user) => user.id === counselorId);
    const counselorDisplayName = selectedCounselor ? getStaffDisplayName(selectedCounselor) : "the selected counselor";

    try {
      await bookSession(trustedIdentity, {
        studentId: selectedStudent.id,
        leadId: selectedStudent.id,
        studentName: selectedStudent.name,
        counselorId,
        counselorName: counselorDisplayName,
        date,
        time,
        topic: topic.trim(),
        status: "scheduled",
        outcomeNotes: "",
      });

      toast({ title: "Session Saved", description: `Session for ${selectedStudent.name} with ${counselorDisplayName} was saved on this device and queued to sync.` });
      handleClose();
    } catch (error) {
      console.error("Failed to save counselling session:", error);
      toast({ variant: "destructive", title: "Session not saved", description: "Could not save this session on this device. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const timeSlots = [
    "08:00 AM","08:30 AM","09:00 AM","09:30 AM","10:00 AM","10:30 AM",
    "11:00 AM","11:30 AM","12:00 PM","12:30 PM","01:00 PM","01:30 PM",
    "02:00 PM","02:30 PM","03:00 PM","03:30 PM","04:00 PM","04:30 PM","05:00 PM",
  ];

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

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

          {/* Student record */}
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <User className="w-3 h-3" /> Student Name
            </Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger className="h-12 rounded-2xl bg-muted/40 border-border/40 font-medium">
                <SelectValue placeholder="Select a student record..." />
              </SelectTrigger>
              <SelectContent className="rounded-2xl max-h-64">
                {students.map((student) => <SelectItem key={student.id} value={student.id} className="rounded-xl">{student.name} · {student.email || "No email"}</SelectItem>)}
              </SelectContent>
            </Select>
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
                          {getStaffInitials(u)}
                        </div>
                        <span className="font-medium">{getStaffDisplayName(u)}</span>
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
            disabled={isSubmitting || isLoadingUsers || availableCounselors.length === 0 || !studentId}
            className="flex-1 h-12 rounded-full font-bold bg-primary text-primary-foreground shadow-md hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            {isSubmitting ? "Booking…" : "Confirm Booking"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
