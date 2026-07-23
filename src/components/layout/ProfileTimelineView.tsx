"use client";

import { type Lead, type Activity } from "@/components/layout/columns";
import { formatDistanceToNow } from "date-fns";
import { History, Edit, MessageSquare, FileUp, CheckCircle, Trash2 } from "lucide-react";

const activityIcons: { [key: string]: React.ElementType } = {
    created: Edit,
    note_added: MessageSquare,
    document_uploaded: FileUp,
    document_deleted: Trash2,
    status_changed: CheckCircle,
    profile_updated: Edit,
    default: History,
};

const renderActivityDetails = (activity: Activity) => {
    switch (activity.action) {
        case "status_changed":
            return (
                <>
                    changed status from{" "}
                    <span className="font-bold">{activity.details?.from}</span> to{" "}
                    <span className="font-bold">{activity.details?.to}</span>.
                </>
            );
        case "note_added":
            return "added a new note.";
        case "document_uploaded":
            return (
                <>
                    uploaded a document:{" "}
                    <span className="font-bold">{activity.details?.documentName}</span>.
                </>
            );
        case "document_deleted":
            return (
                <>
                    deleted a document:{" "}
                    <span className="font-bold">{activity.details?.documentName}</span>.
                </>
            );
        case "created":
            return "created the lead profile.";
        case "profile_updated":
            return "updated the lead profile details.";
        default:
            return `performed an action: ${activity.action}`;
    }
};

interface ProfileTimelineViewProps {
    lead: Lead;
}

export function ProfileTimelineView({ lead }: ProfileTimelineViewProps) {
    const timeline = lead.activity || [];

    return (
        <div className="flex flex-col h-full p-6">
            {timeline.length > 0 ? (
                <div className="relative pl-8 border-l border-outline-variant">
                    {timeline.slice().sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).map((activity) => {
                        const Icon = activityIcons[activity.action] || activityIcons.default;
                        return (
                            <div key={activity.id} className="relative mb-8 last:mb-0">
                                <div className="absolute -left-4 top-1 h-8 w-8 bg-surface rounded-full flex items-center justify-center -translate-x-1/2 ring-4 ring-surface">
                                    <div className="h-6 w-6 rounded-full bg-secondary/10 text-secondary flex items-center justify-center"><Icon className="h-4 w-4" /></div>
                                </div>
                                <div className="pl-4"><p className="text-sm text-foreground"><span className="font-bold">{activity.actor}</span> {renderActivityDetails(activity)}</p><p className="text-xs text-muted-foreground mt-1">{formatDistanceToNow(activity.timestamp, { addSuffix: true })}</p></div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-16 text-muted-foreground"><History className="mx-auto h-12 w-12 opacity-20 mb-4" /><p className="font-medium">No history yet</p><p className="text-sm mt-1">Changes to this lead will be recorded here.</p></div>
            )}
        </div>
    );
}