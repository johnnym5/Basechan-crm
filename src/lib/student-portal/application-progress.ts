import type { Application } from "@/lib/types";
import { APPLICATION_EXCEPTION_STAGES, APPLICATION_PRIMARY_STAGES } from "@/components/applications/types";

export type StudentApplicationStage =
  | { kind: "primary"; label: string; index: number }
  | { kind: "exception"; label: string }
  | { kind: "unknown"; label: string };

function exception(label: string): StudentApplicationStage {
  return { kind: "exception", label };
}

function primary(label: string): StudentApplicationStage {
  return { kind: "primary", label, index: APPLICATION_PRIMARY_STAGES.findIndex((stage) => stage.label === label) };
}

export function classifyStudentApplicationStage(
  application: Pick<Application, "status"> & { stage?: unknown },
): StudentApplicationStage {
  const raw = String(application.stage || application.status || "").trim();
  if (!raw) return { kind: "unknown", label: "Status not provided" };

  const exactPrimary = APPLICATION_PRIMARY_STAGES.find((stage) => stage.label.toLowerCase() === raw.toLowerCase());
  if (exactPrimary) return primary(exactPrimary.label);
  const exactException = APPLICATION_EXCEPTION_STAGES.find((stage) => stage.label.toLowerCase() === raw.toLowerCase());
  if (exactException) return exception(exactException.label);

  const value = raw.toLowerCase();
  if (value.includes("refund") && (value.includes("closed") || value.includes("& closed"))) return exception("Refund & Closed");
  if (value.includes("refund")) return exception("Refund Required");
  if (value.includes("withdraw") || value.includes("cancel")) return exception("Cancel Withdrawn");
  if (value.includes("reject")) return exception("Rejection From Institution");
  if (value.includes("expired") || value.includes("expiry")) return exception("Offer Letter Expired");
  if (value === "other") return exception("Other");

  if (value.includes("visa approved")) return primary("Visa Approved");
  if (value.includes("enroll") || value.includes("closed")) return primary("Enrolled & Closed");
  if (value.includes("cas")) return primary("CAS Received");
  if (value.includes("tuition")) return primary("Tuition Fee Paid");
  if (value.includes("offer") || value.includes("loa") || value.includes("ol") || value === "accepted") return primary("LOA/OL");
  if (value.includes("submitted")) return primary("Submitted");
  if (value.includes("fee")) return primary("Application Fee Paid");
  if (value.includes("review and course") || value.includes("course finalization") || ["review", "reviewing"].includes(value)) {
    return primary("Review And Course Finalization");
  }
  if (["started", "created", "new", "pending"].includes(value)) return primary("Started & Submitted For Options");

  return { kind: "unknown", label: raw };
}

export function getStudentApplicationStatusLabel(
  application: Pick<Application, "status"> & { stage?: unknown },
): string {
  return classifyStudentApplicationStage(application).label;
}

export function summarizeStudentApplications(
  applications: Array<Pick<Application, "status"> & { stage?: unknown }>,
) {
  const stages = applications.map(classifyStudentApplicationStage);
  const offerStageIndex = APPLICATION_PRIMARY_STAGES.findIndex((stage) => stage.label === "LOA/OL");
  return {
    total: applications.length,
    active: stages.filter((stage) => stage.kind === "primary" && stage.label !== "Enrolled & Closed").length,
    offers: stages.filter((stage) => stage.kind === "primary" && stage.index >= offerStageIndex).length,
  };
}
