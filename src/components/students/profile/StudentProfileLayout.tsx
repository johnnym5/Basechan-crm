"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Student } from "@/lib/types";
import { EditStudentForm } from "./EditStudentForm";
import { StudentSummaryCard } from "./StudentSummaryCard";
import { StudentTabs } from "./StudentTabs";

interface StudentProfileLayoutProps {
  student: Student;
  onSave: (updates: Partial<Student>) => Promise<void> | void;
  isSaving?: boolean;
}

export function StudentProfileLayout({
  student,
  onSave,
  isSaving = false,
}: StudentProfileLayoutProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [profile, setProfile] = useState(student);

  useEffect(() => {
    setProfile(student);
  }, [student]);

  const handleSave = async (updates: Partial<Student>) => {
    const optimisticProfile = { ...profile, ...updates, updatedAt: Date.now() };
    setProfile(optimisticProfile);

    try {
      await onSave(updates);
    } catch (error) {
      setProfile(profile);
      throw error;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F9FAFB] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <Button
            asChild
            variant="ghost"
            className="h-9 gap-2 rounded-[8px] px-3 text-sm font-medium text-slate-600 hover:bg-white hover:text-slate-900"
          >
            <Link href="/dashboard/leads-management">
              <ArrowLeft className="h-4 w-4" />
              Students
            </Link>
          </Button>

          {isSaving && (
            <div className="flex items-center gap-2 rounded-[8px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Saving profile
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[350px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <StudentSummaryCard
              student={profile}
              onEdit={() => setIsEditOpen(true)}
            />
          </aside>

          <main className="min-w-0">
            <StudentTabs student={profile} />
          </main>
        </div>
      </div>

      <EditStudentForm
        student={profile}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}

