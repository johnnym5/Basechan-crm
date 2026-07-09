"use client";

import {
  ArrowRight,
  CalendarClock,
  GraduationCap,
  Newspaper,
  Sparkles,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

interface FeedItem {
  title: string;
  description: string;
  meta: string;
}

interface FeedCard {
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
  iconTone: string;
  items: FeedItem[];
}

const feedCards: FeedCard[] = [
  {
    title: "Recent Corporate Updates",
    description: "Internal announcements and operational notices.",
    icon: Newspaper,
    tone: "bg-[#F7F2FA]",
    iconTone: "bg-[#EADDFF] text-[#4F378B]",
    items: [
      {
        title: "Q3 partner onboarding window is open",
        description: "New regional agents can now submit compliance documents.",
        meta: "Today",
      },
      {
        title: "Admissions SLA refresh",
        description: "Application review benchmarks have been updated for faster routing.",
        meta: "2 days ago",
      },
      {
        title: "Document verification policy",
        description: "Finance and visa teams now share one document checklist standard.",
        meta: "This week",
      },
    ],
  },
  {
    title: "Available Scholarships",
    description: "Funding opportunities currently open to applicants.",
    icon: GraduationCap,
    tone: "bg-[#EFF5EF]",
    iconTone: "bg-[#DDEEDC] text-[#2D6A3E]",
    items: [
      {
        title: "Global Merit Award",
        description: "Up to 30% tuition support for high-performing postgraduate applicants.",
        meta: "UK / Canada",
      },
      {
        title: "Women in STEM bursary",
        description: "Priority award for eligible computing and engineering programmes.",
        meta: "Closing soon",
      },
      {
        title: "Regional partner discount",
        description: "B2B candidates may qualify through approved agency channels.",
        meta: "Partner-led",
      },
    ],
  },
  {
    title: "Global Open Intakes/Deadlines",
    description: "Live intake windows and upcoming submission deadlines.",
    icon: CalendarClock,
    tone: "bg-[#EEF6F7]",
    iconTone: "bg-[#D7EEF0] text-[#006A6A]",
    items: [
      {
        title: "January intake",
        description: "Priority applications should be finalized before visa queue pressure rises.",
        meta: "12 weeks left",
      },
      {
        title: "May intake",
        description: "Course availability remains strong across business and computing.",
        meta: "Open",
      },
      {
        title: "September intake",
        description: "High-demand programmes require early document completion.",
        meta: "Planning",
      },
    ],
  },
  {
    title: "Low Tuition Fee Announcements",
    description: "Affordable programme alerts for counsellors and agents.",
    icon: WalletCards,
    tone: "bg-[#FFF8E6]",
    iconTone: "bg-[#F8E6B8] text-[#725B00]",
    items: [
      {
        title: "MBA pathway under budget",
        description: "Selected campuses now sit below the current POF planning threshold.",
        meta: "Featured",
      },
      {
        title: "Foundation route discount",
        description: "Lower deposit option available for eligible direct applicants.",
        meta: "B2C",
      },
      {
        title: "Regional tuition band update",
        description: "New low-fee options added for healthcare and management programmes.",
        meta: "Updated",
      },
    ],
  },
];

function FeedCardView({ card }: { card: FeedCard }) {
  const Icon = card.icon;

  return (
    <section className={cn("rounded-[32px] p-5 ring-1 ring-black/5", card.tone)}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-[20px]", card.iconTone)}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">{card.title}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">{card.description}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="hidden rounded-full px-4 text-sm font-semibold text-slate-700 hover:bg-white/70 sm:inline-flex"
        >
          View All
        </Button>
      </div>

      <div className="space-y-3">
        {card.items.map((item) => (
          <article key={item.title} className="rounded-[24px] bg-white/70 p-4 ring-1 ring-white/70">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{item.description}</p>
              </div>
              <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500">
                {item.meta}
              </span>
            </div>
          </article>
        ))}
      </div>

      <Button
        type="button"
        variant="ghost"
        className="mt-4 rounded-full px-4 text-sm font-semibold text-slate-700 hover:bg-white/70 sm:hidden"
      >
        View All
        <ArrowRight className="h-4 w-4" />
      </Button>
    </section>
  );
}

export function InformationDashboard() {
  const { profile, isStudent, isAgent } = useAuth();
  const displayName = profile?.fullName || profile?.email || "there";
  const workspace = isStudent ? "student portal" : isAgent ? "agent workspace" : "operations hub";

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-[36px] bg-[#FFFBFE] p-6 ring-1 ring-[#E7E0EC] sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#EADDFF] px-4 py-2 text-sm font-semibold text-[#4F378B]">
              <Sparkles className="h-4 w-4" />
              Information Dashboard
            </div>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Welcome back, {displayName}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Your {workspace} is ready. Review corporate updates, scholarship opportunities,
              global intake windows, and low-fee programme announcements from one calm control surface.
            </p>
          </div>

          <div className="rounded-[32px] bg-[#F7F2FA] p-5 ring-1 ring-[#E7E0EC]">
            <p className="text-sm font-medium text-slate-500">Today&apos;s pulse</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-[24px] bg-white p-4">
                <p className="text-2xl font-semibold text-slate-950">4</p>
                <p className="mt-1 text-xs text-slate-500">Live feeds</p>
              </div>
              <div className="rounded-[24px] bg-white p-4">
                <p className="text-2xl font-semibold text-slate-950">12</p>
                <p className="mt-1 text-xs text-slate-500">Highlights</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        {feedCards.map((card) => (
          <FeedCardView key={card.title} card={card} />
        ))}
      </div>
    </div>
  );
}
