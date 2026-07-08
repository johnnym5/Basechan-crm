"use client";

import { useMemo } from "react";
import { Student } from "@/lib/types";
import { TabDataTable } from "../table/TabDataTable";
import { notesColumns, StudentNoteRow } from "./notesColumns";

interface NotesTabContentProps {
  student: Student;
}

export function NotesTabContent({ student }: NotesTabContentProps) {
  const notes = useMemo<StudentNoteRow[]>(
    () => [
      {
        id: `${student.id}-note-1`,
        date: student.updatedAt,
        author: student.counselorName || "Assigned Staff",
        snippet:
          student.notes ||
          `${student.name} is awaiting follow-up on programme fit and preferred destination.`,
        pinned: Boolean(student.notes),
      },
      {
        id: `${student.id}-note-2`,
        date: Math.max(student.updatedAt - 1000 * 60 * 60 * 24 * 4, student.createdAt),
        author: "Admissions Desk",
        snippet: "Initial intake review completed. Confirm academic documents before next counselling touchpoint.",
        pinned: false,
      },
      {
        id: `${student.id}-note-3`,
        date: student.createdAt,
        author: "System",
        snippet: "Student profile created and added to the operational registry.",
        pinned: false,
      },
    ],
    [student]
  );

  return (
    <TabDataTable
      title="Notes"
      data={notes}
      columns={notesColumns}
      getRowId={(row) => row.id}
      emptyMessage="No notes have been recorded for this student."
    />
  );
}
