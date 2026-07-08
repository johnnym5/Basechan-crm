"use client";

import { useMemo } from "react";
import { Student } from "@/lib/types";
import { FeedItem, TimelineFeed } from "../timeline/TimelineFeed";

interface ActivityLogTabContentProps {
  student: Student;
}

export function ActivityLogTabContent({ student }: ActivityLogTabContentProps) {
  const items = useMemo<FeedItem[]>(
    () => [
      {
        id: `${student.id}-activity-1`,
        title: "Status changed from Lead to Applied",
        description:
          "The student moved forward in the admissions pipeline after initial qualification.",
        timestamp: student.updatedAt,
        author: student.counselorName || "Admissions Desk",
        type: "status",
      },
      {
        id: `${student.id}-activity-2`,
        title: "Document uploaded",
        description: "Academic transcript was added to the document vault for review.",
        timestamp: Math.max(student.updatedAt - 1000 * 60 * 60 * 4, student.createdAt),
        author: "Document Team",
        type: "document",
      },
      {
        id: `${student.id}-activity-3`,
        title: "Profile created",
        description: `${student.name} was added to the Student Hub registry.`,
        timestamp: student.createdAt,
        author: "System",
        type: "system",
      },
    ],
    [student]
  );

  return (
    <TimelineFeed
      title="Activity Log"
      items={items}
      emptyMessage="No activity recorded yet."
    />
  );
}
