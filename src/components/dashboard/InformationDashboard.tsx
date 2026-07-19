"use client";

import { useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  GraduationCap,
  Newspaper,
  Sparkles,
  WalletCards,
  Bell,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { MaterialEmptyState } from "@/components/ui/data-state-wrapper";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Dummy data for scholarships
const scholarships = [
  { country: "UK", title: "Global Merit Award", description: "Up to 30% tuition support for high-performing postgraduate applicants.", meta: "UK / Canada" },
  { country: "UK", title: "Women in STEM bursary", description: "Priority award for eligible computing and engineering programmes.", meta: "Closing soon" },
  { country: "Australia", title: "Regional partner discount", description: "B2B candidates may qualify through approved agency channels.", meta: "Partner-led" },
];

const lowTuitionFees = [
  { country: "Canada", title: "MBA pathway under budget", description: "Selected campuses now sit below the current POF planning threshold.", meta: "Featured" },
  { country: "UK", title: "Foundation route discount", description: "Lower deposit option available for eligible direct applicants.", meta: "B2C" },
  { country: "Australia", title: "Regional tuition band update", description: "New low-fee options added for healthcare and management programmes.", meta: "Updated" },
];

const recentUpdates = [
  { title: "Q3 partner onboarding window is open", description: "New regional agents can now submit compliance documents.", meta: "Today" },
  { title: "Admissions SLA refresh", description: "Application review benchmarks have been updated for faster routing.", meta: "2 days ago" },
  { title: "Document verification policy", description: "Finance and visa teams now share one document checklist standard.", meta: "This week" },
];

const notifications = [
  { title: "New lead assigned", description: "You have been assigned a new lead from the UK portal.", time: "10 min ago" },
  { title: "Application updated", description: "Application #4922 status changed to 'Under Review'.", time: "1 hour ago" },
  { title: "System maintenance", description: "CRM will be offline for 30 mins tonight at 2 AM UTC.", time: "Yesterday" },
];

export function InformationDashboard() {
  const { profile, isStudent, isAgent } = useAuth();
  const displayName = profile?.fullName || profile?.email || "there";
  const workspace = isStudent ? "student portal" : isAgent ? "agent workspace" : "operations hub";

  const [scholarshipCountry, setScholarshipCountry] = useState("All");
  const [tuitionCountry, setTuitionCountry] = useState("All");

  const filteredScholarships = scholarshipCountry === "All" 
    ? scholarships 
    : scholarships.filter(s => s.country === scholarshipCountry);

  const filteredTuitions = tuitionCountry === "All"
    ? lowTuitionFees
    : lowTuitionFees.filter(t => t.country === tuitionCountry);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[36px] bg-surface p-6 ring-1 ring-border sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
              <Sparkles className="h-4 w-4" />
              Information Dashboard
            </div>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Welcome back, {displayName}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              Your {workspace} is ready. Review corporate updates, scholarship opportunities,
              and open intakes to plan your day.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:items-end lg:justify-end">
            <Button className="h-14 w-full rounded-full px-8 text-base font-semibold shadow-lg lg:w-auto">
              Start new task
            </Button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Updates Card */}
        <section className="rounded-[32px] p-6 bg-surface ring-1 ring-border flex flex-col h-full">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-blue-500/10 text-blue-600">
                <Newspaper className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">Recent Updates</h2>
                <p className="text-sm text-muted-foreground">Internal announcements & notices.</p>
              </div>
            </div>
            <Button variant="ghost" className="rounded-full font-semibold text-primary hidden sm:inline-flex">
              View All
            </Button>
          </div>
          <div className="space-y-3 flex-1">
            {recentUpdates.length > 0 ? recentUpdates.map((item, i) => (
              <article key={i} className="rounded-[24px] bg-muted/30 p-4 ring-1 ring-border/50">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">{item.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-background px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {item.meta}
                  </span>
                </div>
              </article>
            )) : (
              <MaterialEmptyState title="No updates" description="Check back later for new announcements." />
            )}
          </div>
        </section>

        {/* Notifications Card */}
        <section className="rounded-[32px] p-6 bg-surface ring-1 ring-border flex flex-col h-full">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-amber-500/10 text-amber-600">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">Notifications</h2>
                <p className="text-sm text-muted-foreground">Your recent alerts.</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="rounded-full gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground hidden sm:inline-flex">
              <CheckCircle2 className="w-4 h-4" />
              Mark read
            </Button>
          </div>
          <div className="space-y-3 flex-1">
            {notifications.length > 0 ? notifications.map((item, i) => (
              <article key={i} className="rounded-[24px] bg-muted/30 p-4 ring-1 ring-border/50">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">{item.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                  </div>
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {item.time}
                  </span>
                </div>
              </article>
            )) : (
              <MaterialEmptyState title="All caught up" description="You have no new notifications." />
            )}
          </div>
          <Button variant="ghost" className="mt-4 rounded-full w-full font-semibold text-primary sm:hidden">
            View All Notifications
          </Button>
        </section>

        {/* Available Scholarships Card */}
        <section className="rounded-[32px] p-6 bg-surface ring-1 ring-border flex flex-col h-full">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-emerald-500/10 text-emerald-600">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">Available Scholarships</h2>
                <p className="text-sm text-muted-foreground">Funding opportunities currently open.</p>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <Select value={scholarshipCountry} onValueChange={setScholarshipCountry}>
              <SelectTrigger className="w-full sm:w-[180px] rounded-xl h-10 border-border bg-muted/30 shadow-sm">
                <SelectValue placeholder="Filter by Country" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="All">All Countries</SelectItem>
                <SelectItem value="UK">United Kingdom</SelectItem>
                <SelectItem value="Canada">Canada</SelectItem>
                <SelectItem value="Australia">Australia</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3 flex-1">
            {filteredScholarships.length > 0 ? filteredScholarships.map((item, i) => (
              <article key={i} className="rounded-[24px] bg-muted/30 p-4 ring-1 ring-border/50">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">{item.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-background px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {item.meta}
                  </span>
                </div>
              </article>
            )) : (
              <MaterialEmptyState title="No Scholarships" description={`No scholarships currently available for ${scholarshipCountry}.`} />
            )}
          </div>
        </section>

        {/* Low Tuition Fee Card */}
        <section className="rounded-[32px] p-6 bg-surface ring-1 ring-border flex flex-col h-full">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-purple-500/10 text-purple-600">
                <WalletCards className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">Low Tuition Fees</h2>
                <p className="text-sm text-muted-foreground">Affordable programme alerts.</p>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <Select value={tuitionCountry} onValueChange={setTuitionCountry}>
              <SelectTrigger className="w-full sm:w-[180px] rounded-xl h-10 border-border bg-muted/30 shadow-sm">
                <SelectValue placeholder="Filter by Country" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="All">All Countries</SelectItem>
                <SelectItem value="UK">United Kingdom</SelectItem>
                <SelectItem value="Canada">Canada</SelectItem>
                <SelectItem value="Australia">Australia</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3 flex-1">
            {filteredTuitions.length > 0 ? filteredTuitions.map((item, i) => (
              <article key={i} className="rounded-[24px] bg-muted/30 p-4 ring-1 ring-border/50">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">{item.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-background px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {item.meta}
                  </span>
                </div>
              </article>
            )) : (
              <MaterialEmptyState title="No Records" description={`No low tuition options found for ${tuitionCountry}.`} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
