"use client";

import { useState, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { Student, StudentStatus } from "@/lib/types";
import { PipelineColumn } from "./PipelineColumn";
import { PipelineCard } from "./PipelineCard";
import { createPortal } from "react-dom";

const PIPELINE_STAGES: StudentStatus[] = [
  "Lead",
  "Contacted",
  "Applied",
  "Accepted",
  "Enrolled",
];

interface PipelineBoardProps {
  students: Student[];
  onStatusChange: (studentId: string, newStatus: StudentStatus) => Promise<void>;
}

export function PipelineBoard({ students, onStatusChange }: PipelineBoardProps) {
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const groupedStudents = useMemo(() => {
    return PIPELINE_STAGES.reduce((acc, stage) => {
      acc[stage] = students.filter((s) => s.status === stage);
      return acc;
    }, {} as Record<StudentStatus, Student[]>);
  }, [students]);

  const handleDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === "Student") {
      setActiveStudent(event.active.data.current.student);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveStudent(null);

    if (!over) return;

    const studentId = active.id as string;
    const overId = over.id as string;
    const overType = over.data.current?.type;

    let targetStatus: StudentStatus | null = null;

    if (overType === "Column") {
      targetStatus = overId as StudentStatus;
    } else if (overType === "Student") {
      targetStatus = over.data.current?.student.status;
    }

    if (targetStatus && targetStatus !== activeStudent?.status) {
      await onStatusChange(studentId, targetStatus);
    }
  };

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 h-full min-h-[calc(100vh-12rem)] px-1">
          {PIPELINE_STAGES.map((stage) => (
            <PipelineColumn
              key={stage}
              status={stage}
              students={groupedStudents[stage] || []}
            />
          ))}
        </div>

        {typeof document !== "undefined" &&
          createPortal(
            <DragOverlay>
              {activeStudent ? <PipelineCard student={activeStudent} /> : null}
            </DragOverlay>,
            document.body
          )}
      </DndContext>
    </div>
  );
}
