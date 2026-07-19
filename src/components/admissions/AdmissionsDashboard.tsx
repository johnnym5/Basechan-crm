"use client";

import { ApplicationMatrixChart } from "./ApplicationMatrixChart";
import { TopInstitutesChart } from "./TopInstitutesChart";
import { StudentGrowthChart } from "./StudentGrowthChart";
import { TopDestinationsChart } from "./TopDestinationsChart";
import { StatusFunnelChart } from "./StatusFunnelChart";
import { MaterialEmptyState } from "@/components/ui/data-state-wrapper";
import { AlertCircle } from "lucide-react";

const APP_STATUS_DATA = [
  { stage: "Started & Submitted", count: 850 },
  { stage: "Review", count: 620 },
  { stage: "Course Finalization", count: 410 },
  { stage: "LOA/OL", count: 290 },
  { stage: "Visa Approved", count: 180 },
];

const STUDENT_STATUS_DATA = [
  { stage: "Enquiry", count: 1200 },
  { stage: "Applied", count: 850 },
  { stage: "Offer", count: 620 },
  { stage: "Enrolled", count: 410 },
  { stage: "Graduated", count: 150 },
];

export function AdmissionsDashboard() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full">
      {/* 1. Top Tier Metrics (Grid of 3 Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* High-Level Stats */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 flex flex-col justify-center gap-6">
          <div className="flex justify-between items-end border-b border-gray-100 pb-4">
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Students</span>
            <span className="text-4xl font-medium text-foreground">1,250</span>
          </div>
          <div className="flex justify-between items-end border-b border-gray-100 pb-4">
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Applications</span>
            <span className="text-4xl font-medium text-foreground">3,400</span>
          </div>
          <div className="flex justify-between items-end">
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Tuition Fee Paid</span>
            <span className="text-4xl font-medium text-foreground">410</span>
          </div>
        </div>

        {/* Application Matrix (Donut Chart) */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1 min-h-[350px]">
          <ApplicationMatrixChart />
        </div>

        {/* Top Institutes */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1 min-h-[350px]">
          <TopInstitutesChart />
        </div>

      </div>

      {/* 2. Middle Tier (Red-Flagged Applications) */}
      <div className="bg-red-50/50 dark:bg-red-950/10 rounded-[28px] p-6 shadow-sm border border-red-100 dark:border-red-900/30">
        <div className="mb-4">
          <h2 className="text-lg font-semibold tracking-tight text-red-700 dark:text-red-400">Red-Flagged Applications</h2>
          <p className="text-sm text-red-600/70 dark:text-red-400/70">Applications stuck in pipeline.</p>
        </div>
        <div className="bg-white/50 dark:bg-black/20 rounded-[24px] p-2">
          <MaterialEmptyState 
            icon={<AlertCircle className="w-8 h-8 text-red-400" />}
            title="No red flag rules configured"
            description="Set up rules to automatically flag applications that have been stuck in a stage for too long."
            actionLabel="Configure rules"
            onAction={() => {}}
          />
        </div>
      </div>

      {/* 3. Bottom Tier (Trends & Status Breakdowns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Growth */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1 min-h-[400px]">
          <StudentGrowthChart />
        </div>

        {/* Top Destinations */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1 min-h-[400px]">
          <TopDestinationsChart />
        </div>

        {/* Application Status */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1 min-h-[400px]">
          <StatusFunnelChart 
            title="Application Status" 
            description="Current stage of all active applications."
            data={APP_STATUS_DATA}
            color="#4285F4" // Google Blue
          />
        </div>

        {/* Student Status */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1 min-h-[400px]">
          <StatusFunnelChart 
            title="Student Status" 
            description="Overall status of students in the CRM."
            data={STUDENT_STATUS_DATA}
            color="#34A853" // Google Green
          />
        </div>
      </div>

    </div>
  );
}
