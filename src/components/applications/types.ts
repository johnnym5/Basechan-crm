import type { Application, BusinessModel } from "@/lib/types";

export type ApplicationBusinessFilter = "all" | BusinessModel;

export type ApplicationStageKind = "primary" | "exception";

export interface ApplicationPipelineStage {
  id: string;
  label: string;
  kind: ApplicationStageKind;
}

export interface ApplicationDashboardRecord {
  id: string;
  applicationId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  businessModel: BusinessModel;
  institution: string;
  program: string;
  intake: string;
  status: string;
  stage: string;
  vendor: string;
  leadSource: string;
  leadMedium: string;
  agentName: string;
  createdAt: number;
  createdBy: string;
  updatedAt: number;
  flagged: boolean;
  preferenceOrder?: number;
  uiTag?: string;
  taTag?: string;
  sourceApplication: Application;
}

export type DocumentChecklistStatus = "provided" | "missing" | "review" | "not-required";

export interface DocumentChecklistItem {
  id: string;
  label: string;
  owner: string;
  required: boolean;
  status: DocumentChecklistStatus;
  notes: string;
}

export const APPLICATION_PRIMARY_STAGES: ApplicationPipelineStage[] = [
  { id: "started-submitted-options", label: "Started & Submitted For Options", kind: "primary" },
  { id: "review-course-finalization", label: "Review And Course Finalization", kind: "primary" },
  { id: "application-fee-paid", label: "Application Fee Paid", kind: "primary" },
  { id: "submitted", label: "Submitted", kind: "primary" },
  { id: "loa-ol", label: "LOA/OL", kind: "primary" },
  { id: "tuition-fee-paid", label: "Tuition Fee Paid", kind: "primary" },
  { id: "cas-received", label: "CAS Received", kind: "primary" },
  { id: "visa-approved", label: "Visa Approved", kind: "primary" },
  { id: "enrolled-closed", label: "Enrolled & Closed", kind: "primary" },
];

export const APPLICATION_EXCEPTION_STAGES: ApplicationPipelineStage[] = [
  { id: "cancel-withdrawn", label: "Cancel Withdrawn", kind: "exception" },
  { id: "refund-required", label: "Refund Required", kind: "exception" },
  { id: "offer-letter-expired", label: "Offer Letter Expired", kind: "exception" },
  { id: "refund-closed", label: "Refund & Closed", kind: "exception" },
  { id: "rejection-from-institution", label: "Rejection From Institution", kind: "exception" },
  { id: "other", label: "Other", kind: "exception" },
];

export const APPLICATION_PIPELINE_STAGES = [
  ...APPLICATION_PRIMARY_STAGES,
  ...APPLICATION_EXCEPTION_STAGES,
];

export const APPLICATION_EXCEPTION_STAGE_LABELS = new Set(
  APPLICATION_EXCEPTION_STAGES.map((stage) => stage.label)
);
