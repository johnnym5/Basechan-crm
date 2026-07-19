"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStudents } from "@/hooks/useStudents";
import { StudentProfileLayout } from "@/components/students/profile/StudentProfileLayout";

function StudentProfileContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { students, loading, updateStudent } = useStudents();
  const student = id ? students.find((item) => item.id === id) : undefined;

  if (loading || (id && !student && students.length === 0)) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!id || !student) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
          No student identified
        </p>
        <Button asChild variant="outline" className="h-10 rounded-[8px] px-6">
          <Link href="/dashboard/leads-management">Return to Student List</Link>
        </Button>
      </div>
    );
  }

  return (
    <StudentProfileLayout
      student={student}
      onSave={async (updates) => {
        await updateStudent(student.id, updates);
      }}
    />
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[80vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <StudentProfileContent />
    </Suspense>
  );
}

