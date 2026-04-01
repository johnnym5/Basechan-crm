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
  "Reviewing",
  "Accepted",
  "Enrolled",
];

interface PipelineBoardProps {
  students: Student[];
  onStatusChange: (studentId: string, newStatus: StudentStatus, newSortOrder?: number) => Promise<void>;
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
      acc[stage] = students
        .filter((s) => s.status === stage)
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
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

    if (!over || !activeStudent) return;

    const studentId = active.id as string;
    const overId = over.id as string;
    const overType = over.data.current?.type;

    let targetStatus: StudentStatus = activeStudent.status;
    let newOrder = activeStudent.sortOrder || 0;

    if (overType === "Column") {
      targetStatus = overId as StudentStatus;
      const targetColumnStudents = groupedStudents[targetStatus];
      if (targetColumnStudents.length > 0) {
        newOrder = (targetColumnStudents[targetColumnStudents.length - 1].sortOrder || 0) + 1000;
      } else {
        newOrder = 1000;
      }
    } else if (overType === "Student") {
      targetStatus = over.data.current?.student.status;
      const targetStudentId = overId;
      const targetColumnStudents = groupedStudents[targetStatus];
      
      const overIndex = targetColumnStudents.findIndex(s => s.id === targetStudentId);
      const activeIndexInTarget = targetColumnStudents.findIndex(s => s.id === studentId);
      
      if (overIndex >= 0) {
        const isBelow = activeIndexInTarget !== -1 && activeIndexInTarget < overIndex ? true : false;
        
        let prevOrder = 0;
        let nextOrder = 0;

        if (isBelow) {
          prevOrder = targetColumnStudents[overIndex]?.sortOrder || 0;
          nextOrder = targetColumnStudents[overIndex + 1]?.sortOrder || prevOrder + 2000;
        } else {
          nextOrder = targetColumnStudents[overIndex]?.sortOrder || 0;
          prevOrder = overIndex > 0 ? (targetColumnStudents[overIndex - 1]?.sortOrder || 0) : nextOrder - 2000;
        }

        newOrder = prevOrder + (nextOrder - prevOrder) / 2;
      }
    }

    if (targetStatus !== activeStudent.status || Math.abs(newOrder - (activeStudent.sortOrder || 0)) > 0.1) {
      await onStatusChange(studentId, targetStatus, newOrder);
    }
  };

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4 scrollbar-hide">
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
            <DragOverlay dropAnimation={null}>
              {activeStudent ? (
                <div className="w-[280px] rotate-3 opacity-90">
                  <PipelineCard student={activeStudent} />
                </div>
              ) : null}
            </DragOverlay>,
            document.body
          )}
      </DndContext>
    </div>
  );
}
