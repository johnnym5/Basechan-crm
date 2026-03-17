"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Student } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface PipelineCardProps {
  student: Student;
}

export function PipelineCard({ student }: PipelineCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: student.id,
    data: {
      type: "Student",
      student,
    },
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group relative",
        isDragging && "opacity-50 grayscale"
      )}
    >
      <Card className="hover:border-primary/50 cursor-grab active:cursor-grabbing transition-colors shadow-sm">
        <CardContent className="p-3 space-y-2">
          <div className="flex items-start justify-between">
            <h4 className="text-sm font-semibold truncate pr-6">{student.name}</h4>
            <MoreHorizontal className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          
          <p className="text-xs text-muted-foreground truncate">{student.program}</p>
          
          <div className="flex flex-col gap-1 pt-1">
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <Mail className="w-3 h-3" />
              {student.email}
            </div>
            {student.phone && (
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <Phone className="w-3 h-3" />
                {student.phone}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
