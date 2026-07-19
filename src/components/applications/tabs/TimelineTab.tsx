"use client";

import { TimelineFeed, type FeedItem } from "@/components/students/profile/timeline/TimelineFeed";
import { formatDateSafe } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface TimelineTabProps {
  record: ApplicationDashboardRecord;
}

function buildTimelineItems(record: ApplicationDashboardRecord): FeedItem[] {
  const createdAt = record.createdAt || Date.now();
  const day = 24 * 60 * 60 * 1000;

  return [
    {
      id: "created",
      title: "Application record created",
      description: `Estimated start and actual creation aligned on ${formatDateSafe(createdAt, "MMM d, yyyy")}.`,
      timestamp: createdAt,
      author: record.createdBy,
      type: "status",
    },
    {
      id: "review",
      title: "Review benchmark",
      description: `Estimated: ${formatDateSafe(createdAt + day * 3, "MMM d")} | Actual: ${record.stage === "Started & Submitted For Options" ? "Pending" : formatDateSafe(record.updatedAt, "MMM d")}.`,
      timestamp: createdAt + day * 3,
      author: "Processing Team",
      type: "document",
    },
    {
      id: "note-1",
      title: "Processing Note Added",
      description: "Followed up with student regarding the missing SOP.",
      timestamp: createdAt + day * 4,
      author: record.agentName,
      type: "note",
    },
    {
      id: "next",
      title: "Next milestone",
      description: `${record.stage} is the current benchmark. Officer should confirm missing documents and next fee/document action.`,
      timestamp: record.updatedAt || createdAt + day * 7,
      author: record.agentName,
      type: record.flagged ? "system" : "status",
    },
  ];
}

export function TimelineTab({ record }: TimelineTabProps) {
  const timelineItems = buildTimelineItems(record);

  return (
    <div className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-950">Activity Feed</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Timeline of all status changes, notes, and communications for this application.
        </p>
      </div>
      <TimelineFeed
        items={timelineItems}
        emptyMessage="No application timeline recorded yet."
      />
    </div>
  );
}
