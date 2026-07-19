"use client";

import { useEffect, useState } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useStudents } from "@/hooks/useStudents";
import type { Student } from "@/lib/types";
import { Loader2, UserRound, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StudentTabs } from "@/components/students/profile/StudentTabs";
import { StudentSummaryCard } from "@/components/students/profile/StudentSummaryCard";
import { EditStudentForm } from "@/components/students/profile/EditStudentForm";
import { MaterialErrorBoundary } from "@/components/resilience/MaterialErrorBoundary";
import { cn } from "@/lib/utils";

/**
 * GlobalStudentProfileDialog
 * ─────────────────────────────────────────────────────────────────────────
 * A globally-mounted dialog that reacts to the Zustand `useUIStore`.
 * Any component anywhere in the app can call `openStudentProfile(id)` to
 * trigger this overlay without passing props through the component tree.
 *
 * Mount once in: src/app/layout.tsx  →  <GlobalStudentProfileDialog />
 */
export function GlobalStudentProfileDialog() {
  const { activeStudentId, closeStudentProfile } = useUIStore();
  const { students } = useStudents();

  const [student, setStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Derive the student record from the active ID
  useEffect(() => {
    if (!activeStudentId) {
      setStudent(null);
      return;
    }
    const found = students.find((s) => s.id === activeStudentId) ?? null;
    setStudent(found);
  }, [activeStudentId, students]);

  const isOpen = Boolean(activeStudentId);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeStudentProfile()}>
      <DialogContent
        className={cn(
          // Material You elevated surface card
          "max-w-5xl w-full rounded-[28px] border-none p-0 shadow-2xl",
          "bg-[#FFFBFE] dark:bg-[#1C1B1F]",
          // Tall but scrollable
          "max-h-[90vh] overflow-hidden flex flex-col"
        )}
      >
        {/* ── Header ─────────────────────────────────────────────────── */}
        <DialogHeader className="flex-shrink-0 flex flex-row items-center gap-4 p-5 pb-4 bg-[#F7F2FA] dark:bg-[#2B2930] border-b border-[#E7E0EC] dark:border-white/10">
          <div className="w-12 h-12 rounded-[20px] bg-[#EADDFF] dark:bg-[#4A4458] flex items-center justify-center shrink-0">
            <UserRound className="w-6 h-6 text-[#4F378B] dark:text-[#CBBEFF]" />
          </div>
          <div className="flex-1 min-w-0">
            <DialogTitle className="text-lg font-bold tracking-tight text-slate-950 dark:text-white truncate">
              {student ? student.fullName : "Loading Profile..."}
            </DialogTitle>
            {student && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {student.program} · {student.intake} · <span className="font-semibold">{student.status}</span>
              </p>
            )}
          </div>
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={closeStudentProfile}
            className="rounded-full w-9 h-9 hover:bg-black/10 dark:hover:bg-white/10 shrink-0"
          >
            <X className="w-5 h-5" />
            <span className="sr-only">Close</span>
          </Button>
        </DialogHeader>

        {/* ── Body ───────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto">
          {!student ? (
            // Loading skeleton while student resolves
            <div className="flex flex-col items-center justify-center gap-4 p-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#4F378B]" />
              <p className="text-sm text-slate-500">Loading student profile…</p>
            </div>
          ) : (
            <MaterialErrorBoundary moduleName="Student Profile">
              <div className="grid grid-cols-1 gap-0 lg:grid-cols-[300px_minmax(0,1fr)]">
                {/* Left: Summary card */}
                <div className="p-5 border-r border-[#E7E0EC] dark:border-white/10 shrink-0">
                  <StudentSummaryCard
                    student={student}
                    onEdit={() => setIsEditOpen(true)}
                  />
                </div>

                {/* Right: Tabs */}
                <div className="p-5 min-w-0">
                  <StudentTabs student={student} />
                </div>
              </div>
            </MaterialErrorBoundary>
          )}
        </div>

        {/* ── Footer ─────────────────────────────────────────────────── */}
        {student && (
          <div className="flex-shrink-0 flex items-center justify-between p-4 pt-3 border-t border-[#E7E0EC] dark:border-white/10 bg-[#FFFBFE] dark:bg-[#1C1B1F]">
            <Button
              variant="ghost"
              onClick={closeStudentProfile}
              className="rounded-full text-sm font-semibold"
            >
              Close
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsEditOpen(true)}
                className="rounded-full text-sm font-semibold"
              >
                Edit Details
              </Button>
              <Button
                asChild
                className="rounded-full bg-[#4F378B] px-5 text-white text-sm font-semibold hover:bg-[#3f2d70]"
              >
                <a href={`/dashboard/leads-management/${student.id}`}>
                  Open Full Profile
                </a>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>

      {/* Edit form sheet — outside DialogContent to avoid stacking contexts */}
      {student && (
        <EditStudentForm
          student={student}
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          onSave={async () => {
            setIsEditOpen(false);
          }}
        />
      )}
    </Dialog>
  );
}

