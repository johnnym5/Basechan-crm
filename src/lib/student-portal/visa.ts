type VisaState = "complete" | "pending" | "scheduled" | "exception" | "unknown";

export interface VisaMilestone {
  id: "cas" | "ihs" | "biometrics" | "decision";
  label: string;
  value: string;
  state: VisaState;
  date?: number;
}

type VisaRecord = {
  casStatus?: unknown;
  ihsStatus?: unknown;
  biometricsDate?: unknown;
  visaDecision?: unknown;
};

function statusMilestone(id: VisaMilestone["id"], label: string, raw: unknown, completeValues: string[], exceptionValues: string[] = []): VisaMilestone {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value) return { id, label, value: "Not recorded", state: "unknown" };
  const normalized = value.toLowerCase();
  const state: VisaState = completeValues.includes(normalized)
    ? "complete"
    : exceptionValues.includes(normalized)
      ? "exception"
      : "pending";
  return { id, label, value, state };
}

export function getVisaMilestones(record: VisaRecord): VisaMilestone[] {
  const biometricsDate = typeof record.biometricsDate === "number" && Number.isFinite(record.biometricsDate) && record.biometricsDate > 0
    ? record.biometricsDate
    : undefined;

  return [
    statusMilestone("cas", "CAS", record.casStatus, ["issued"]),
    statusMilestone("ihs", "IHS", record.ihsStatus, ["paid"]),
    biometricsDate
      ? { id: "biometrics", label: "Biometrics", value: "Appointment recorded", state: "scheduled", date: biometricsDate }
      : { id: "biometrics", label: "Biometrics", value: "Not scheduled", state: "unknown" },
    statusMilestone("decision", "Visa decision", record.visaDecision, ["approved"], ["refused", "rejected", "denied"]),
  ];
}
