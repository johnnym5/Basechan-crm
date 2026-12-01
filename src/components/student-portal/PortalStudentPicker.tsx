"use client";

import type { Student } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function PortalStudentPicker({ students, value, onChange }: {
  students: Student[];
  value: string;
  onChange: (studentId: string) => void;
}) {
  if (students.length < 2) return null;
  return <div className="flex justify-end">
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-full rounded-lg border-slate-200 bg-white text-xs sm:w-64"><SelectValue placeholder="Choose student" /></SelectTrigger>
      <SelectContent>{students.map((student) => <SelectItem key={student.id} value={student.id}>{student.name}</SelectItem>)}</SelectContent>
    </Select>
  </div>;
}
