"use client";

import { TimelineFeed, type FeedItem } from "@/components/students/profile/timeline/TimelineFeed";
import { formatDateSafe } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface TimelineTabProps {
  record: ApplicationDashboardRecord;
}

function buildTimelineItems(record: ApplicationDashboardRecord): FeedItem[] {
  const stages = Array.isArray(record.sourceApplication.stageHistory)
    ? record.sourceApplication.stageHistory as { stage?: unknown; changedAt?: unknown; changedBy?: unknown }[]
    : [];
  const items: FeedItem[] = stages.flatMap((entry, index) => {
    if (typeof entry.stage !== "string" || typeof entry.changedAt !== "number") return [];
    return [{
      id: `stage-${index}-${entry.changedAt}`,
      title: `Stage changed to ${entry.stage}`,
      description: "Application stage updated.",
      timestamp: entry.changedAt,
      author: typeof entry.changedBy === "string" ? entry.changedBy : record.agentName,
      type: "status",
    }];
  });
  if (record.createdAt > 0) items.push({
    id: "created",
    title: "Application record created",
    description: `Created ${formatDateSafe(record.createdAt, "MMM d, yyyy")}.`,
    timestamp: record.createdAt,
    author: record.createdBy,
    type: "status",
  });
  return items.sort((a, b) => b.timestamp - a.timestamp);
}

export function TimelineTab({ record }: TimelineTabProps) {
  const timelineItems = buildTimelineItems(record);

  return (
    <div className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-950">Activity Feed</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Recorded creation and stage changes for this application. Estimated dates are shown only when configured.
        </p>
      </div>
      <TimelineFeed
        items={timelineItems}
        emptyMessage="No application timeline recorded yet."
      />
    </div>
  );
}
