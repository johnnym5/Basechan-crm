"use client";

import { useMemo } from "react";
import type { Activity, Student } from "@/lib/types";
import { FeedItem, TimelineFeed } from "../timeline/TimelineFeed";

interface ActivityLogTabContentProps {
  student: Student;
  activities: Activity[];
}

const activityTypes: Record<Activity["type"], FeedItem["type"]> = {
  call: "phone-call",
  email: "email",
  meeting: "system",
  status_change: "status",
  task_created: "system",
  task_completed: "system",
  task_reopened: "system",
  document_uploaded: "document",
  reenquiry: "system",
  note: "note",
};

export function ActivityLogTabContent({ student, activities }: ActivityLogTabContentProps) {
  const items = useMemo<FeedItem[]>(() => activities.map((activity) => ({
    id: activity.id,
    title: activity.title,
    description: activity.description,
    timestamp: activity.createdAt,
    author: activity.createdBy,
    type: activityTypes[activity.type],
  })), [activities]);

  return <TimelineFeed title={`${student.name} activity`} items={items} emptyMessage="No activity recorded yet." />;
}
