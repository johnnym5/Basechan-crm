"use client";

import { AlertCircle, CheckCircle2, Clock3, FileCheck2, FileX2, MinusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  ApplicationDashboardRecord,
  DocumentChecklistItem,
  DocumentChecklistStatus,
} from "./types";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { UploadCloud } from "lucide-react";

interface DocumentChecklistTabProps {
  record: ApplicationDashboardRecord;
}

const statusConfig: Record<
  DocumentChecklistStatus,
  { label: string; icon: typeof CheckCircle2; className: string; surface: string }
> = {
  provided: {
    label: "Provided",
    icon: CheckCircle2,
    className: "bg-[#DDEEDC] text-[#2D6A3E]",
    surface: "bg-[#F1F8F4] ring-[#D9F0E3]",
  },
  missing: {
    label: "Missing",
    icon: FileX2,
    className: "bg-[#F9DEDC] text-[#B3261E]",
    surface: "bg-[#FFF4F3] ring-[#F9DEDC]",
  },
  review: {
    label: "Review",
    icon: Clock3,
    className: "bg-[#F8E6B8] text-[#725B00]",
    surface: "bg-[#FFF8E6] ring-[#F8E6B8]",
  },
  "not-required": {
    label: "Not Required",
    icon: MinusCircle,
    className: "bg-slate-100 text-slate-600",
    surface: "bg-slate-50 ring-slate-200",
  },
};

function buildChecklist(record: ApplicationDashboardRecord): DocumentChecklistItem[] {
  const isB2B = record.businessModel === "B2B";
  const isCasStage = record.stage === "CAS Received" || record.stage === "Visa Approved" || record.stage === "Enrolled & Closed";
  const isException = record.flagged;

  return [
    {
      id: "passport",
      label: "Passport biodata page",
      owner: "Student",
      required: true,
      status: "provided",
      notes: "Identity document captured for the application file.",
    },
    {
      id: "transcript",
      label: "Academic transcript",
      owner: "Counsellor",
      required: true,
      status: isException ? "review" : "provided",
      notes: isException ? "Needs officer review before resubmission." : "Verified against programme requirement.",
    },
    {
      id: "sop",
      label: "Statement of purpose",
      owner: "Processing Officer",
      required: true,
      status: record.stage === "Started & Submitted For Options" ? "missing" : "provided",
      notes: "Required before final institution submission.",
    },
    {
      id: "pof",
      label: "Proof of funds",
      owner: "Finance",
      required: isCasStage,
      status: isCasStage ? "review" : "not-required",
      notes: isCasStage ? "Finance review required before visa milestone." : "Required after offer/CAS movement.",
    },
    {
      id: "agent-agreement",
      label: "Agent agreement",
      owner: "Agent Desk",
      required: isB2B,
      status: isB2B ? "provided" : "not-required",
      notes: isB2B ? `Linked to ${record.agentName}.` : "Only required for B2B applications.",
    },
    {
      id: "loa",
      label: "Offer letter / LOA",
      owner: "Institution",
      required: record.stage !== "Started & Submitted For Options",
      status: record.stage === "LOA/OL" || isCasStage ? "provided" : "missing",
      notes: "Institution-issued offer evidence for downstream milestones.",
    },
  ];
}

export function DocumentChecklistTab({ record }: DocumentChecklistTabProps) {
  const initialChecklist = buildChecklist(record);
  const [checklist, setChecklist] = useState<DocumentChecklistItem[]>(initialChecklist);
  const { toast } = useToast();

  const missingCount = checklist.filter((item) => item.status === "missing").length;
  const reviewCount = checklist.filter((item) => item.status === "review").length;

  const handleStatusChange = (id: string, newStatus: DocumentChecklistStatus) => {
    setChecklist(checklist.map(item => item.id === id ? { ...item, status: newStatus } : item));
    toast({
      title: "Document Updated",
      description: `Document status changed to ${newStatus}.`,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    toast({
      title: "File Uploaded",
      description: "Document successfully securely uploaded to the student file.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border-2 border-dashed border-[#E7E0EC] bg-[#F7F2FA] p-8 text-center transition-colors hover:border-[#4F378B]/50 hover:bg-[#EADDFF]/20"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleFileUpload}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white ring-1 ring-[#E7E0EC] mb-4 text-[#4F378B]">
          <UploadCloud className="h-6 w-6" />
        </div>
        <h4 className="text-base font-semibold text-slate-950">Upload a new document</h4>
        <p className="mt-1 text-sm text-slate-500 mb-4">Drag and drop files here, or click to browse</p>
        <div className="relative mx-auto w-max">
          <Button variant="outline" className="rounded-full bg-white px-6">
            Browse Files
          </Button>
          <input
            type="file"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      <div className="rounded-[28px] bg-[#F7F2FA] p-5 ring-1 ring-[#E7E0EC]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-[#EADDFF] text-[#4F378B]">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-950">Document Checklist</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Verification grid for {record.studentName}'s {record.institution} application.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge className="rounded-full border-0 bg-[#F9DEDC] px-3 py-1 text-[#B3261E]">
              {missingCount} missing
            </Badge>
            <Badge className="rounded-full border-0 bg-[#F8E6B8] px-3 py-1 text-[#725B00]">
              {reviewCount} review
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {checklist.map((item) => {
          const config = statusConfig[item.status];
          const Icon = config.icon;

          return (
            <article
              key={item.id}
              className={cn("rounded-[28px] p-4 ring-1", config.surface)}
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-slate-950">{item.label}</h4>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Owner: {item.owner}
                  </p>
                </div>
                <Badge className={cn("rounded-full border-0 px-3 py-1", config.className)}>
                  <Icon className="mr-1 h-3.5 w-3.5" />
                  {config.label}
                </Badge>
              </div>

              <div className="flex items-start gap-3 rounded-[20px] bg-white/70 p-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <p className="text-sm leading-6 text-slate-600">{item.notes}</p>
              </div>

              <div className="mt-4 flex items-center gap-1 rounded-full bg-slate-100 p-1">
                {(["missing", "review", "provided"] as DocumentChecklistStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(item.id, status)}
                    className={cn(
                      "flex-1 rounded-full py-1.5 text-xs font-semibold capitalize transition-all",
                      item.status === status
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
