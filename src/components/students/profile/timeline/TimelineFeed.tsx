"use client";

import {
  Activity,
  Bot,
  FileText,
  Mail,
  MessageCircle,
  MessageSquareText,
  Phone,
  RefreshCw,
  StickyNote,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { formatDateSafe } from "@/lib/utils";
import { cn } from "@/lib/utils";

export type FeedItemType =
  | "system"
  | "status"
  | "document"
  | "message"
  | "email"
  | "whatsapp"
  | "sms"
  | "ai-call"
  | "phone-call"
  | "note";

export interface FeedItem {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  author: string;
  type: FeedItemType;
  icon?: LucideIcon;
}

interface TimelineFeedProps {
  items: FeedItem[];
  title?: string;
  emptyMessage?: string;
}

const typeConfig: Record<
  FeedItemType,
  { icon: LucideIcon; nodeClassName: string }
> = {
  system: {
    icon: Activity,
    nodeClassName: "bg-slate-100 text-slate-600 ring-slate-200",
  },
  status: {
    icon: RefreshCw,
    nodeClassName: "bg-blue-50 text-blue-700 ring-blue-100",
  },
  document: {
    icon: FileText,
    nodeClassName: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  message: {
    icon: MessageSquareText,
    nodeClassName: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  },
  email: {
    icon: Mail,
    nodeClassName: "bg-sky-50 text-sky-700 ring-sky-100",
  },
  whatsapp: {
    icon: MessageCircle,
    nodeClassName: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  sms: {
    icon: MessageSquareText,
    nodeClassName: "bg-amber-50 text-amber-700 ring-amber-100",
  },
  "ai-call": {
    icon: Bot,
    nodeClassName: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  "phone-call": {
    icon: Phone,
    nodeClassName: "bg-rose-50 text-rose-700 ring-rose-100",
  },
  note: {
    icon: StickyNote,
    nodeClassName: "bg-yellow-50 text-yellow-700 ring-yellow-100",
  },
};

export function TimelineFeed({
  items,
  title,
  emptyMessage = "No activity recorded yet.",
}: TimelineFeedProps) {
  const sortedItems = [...items].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="rounded-[8px] border border-slate-200 bg-[#F9FAFB] p-4 shadow-sm">
      {title && (
        <div className="mb-4 rounded-[8px] border border-slate-200 bg-white px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        </div>
      )}

      {sortedItems.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="relative pl-10">
          <div className="absolute bottom-6 left-5 top-6 w-px bg-slate-200" />

          <div className="space-y-4">
            {sortedItems.map((item) => {
              const config = typeConfig[item.type];
              const Icon = item.icon ?? config.icon;

              return (
                <article key={item.id} className="relative">
                  <div
                    className={cn(
                      "absolute -left-[34px] top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white ring-4",
                      config.nodeClassName
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="rounded-[8px] border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {item.description}
                        </p>
                      </div>
                      <time className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {formatDateSafe(item.timestamp, "MMM d, h:mm a")}
                      </time>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <UserRound className="h-3.5 w-3.5" />
                      <span>{item.author}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
