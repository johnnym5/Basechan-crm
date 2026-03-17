"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Student, StudentStatus } from "@/lib/types";
import { PipelineCard } from "./PipelineCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface PipelineColumnProps {
  status: StudentStatus;
  students: Student[];
}

export function PipelineColumn({ status, students }: PipelineColumnProps) {
  const { setNodeRef } = useDroppable({
    id: status,
    data: {
      type: "Column",
      status,
    },
  });

  return (
    <div className="flex flex-col h-full min-w-[280px] w-[280px] bg-muted/30 rounded-lg border">
      <div className="p-3 border-b bg-white/50 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          {status}
        </h3>
        <Badge variant="secondary" className="bg-white border shadow-sm">
          {students.length}
        </Badge>
      </div>

      <ScrollArea className="flex-1 p-2">
        <div
          ref={setNodeRef}
          className="flex flex-col gap-2 min-h-[100px]"
        >
          <SortableContext
            items={students.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            {students.map((student) => (
              <PipelineCard key={student.id} student={student} />
            ))}
          </SortableContext>
        </div>
      </ScrollArea>
    </div>
  );
}
