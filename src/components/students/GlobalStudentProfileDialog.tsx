"use client";

import { useEffect, useState } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useStudents } from "@/hooks/useStudents";
import Link from "next/link";
import type { Student } from "@/lib/types";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StudentTabs } from "@/components/students/profile/StudentTabs";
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
  const { students, updateStudent } = useStudents();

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
          "h-[min(94dvh,1000px)] w-[min(96vw,1600px)] max-w-none overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-none",
          "flex flex-col"
        )}
      >
        <DialogTitle className="sr-only">{student ? `${student.name} student profile` : "Loading student profile"}</DialogTitle>
        <div className="min-h-0 flex-1 overflow-hidden">
          {!student ? (
            <div className="flex flex-col items-center justify-center gap-4 p-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="text-sm text-slate-500">Loading student profile…</p>
            </div>
          ) : (
            <MaterialErrorBoundary moduleName="Student Profile">
              <StudentTabs student={student} onEdit={() => setIsEditOpen(true)} onUpdate={async (updates) => { await updateStudent(student.id, updates); }} />
            </MaterialErrorBoundary>
          )}
        </div>

        {/* ── Footer ─────────────────────────────────────────────────── */}
        {student && (
          <div className="flex-shrink-0 flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3">
            <Button
              variant="ghost"
              onClick={closeStudentProfile}
              className="rounded-full text-sm font-semibold"
            >
              Close
            </Button>
            <div className="flex gap-2">
              <Button asChild className="rounded-full bg-[#4F378B] px-5 text-white text-sm font-semibold hover:bg-[#3f2d70]">
                <Link href={`/dashboard/leads-management/profile?id=${encodeURIComponent(student.id)}`} onClick={closeStudentProfile}>
                  Open Full Profile
                </Link>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>

      {/* Edit form sheet — outside DialogContent to avoid stacking contexts */}
      {student && (
        <EditStudentForm
          student={student}
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          onSave={async (updates) => { await updateStudent(student.id, updates); }}
        />
      )}
    </Dialog>
  );
}

