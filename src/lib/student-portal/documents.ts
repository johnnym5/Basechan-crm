import type { DocumentAsset, DocumentRequest } from "@/lib/types";

export const STUDENT_DOCUMENT_REQUIREMENTS: { type: DocumentAsset["documentType"]; label: string }[] = [
  { type: "Passport", label: "Passport" },
  { type: "Transcript", label: "Academic transcripts" },
  { type: "SOP", label: "Statement of purpose" },
  { type: "CV", label: "Curriculum vitae" },
  { type: "LOR", label: "Recommendation letters" },
  { type: "POF", label: "Proof of funds" },
  { type: "TB", label: "TB test certificate" },
  { type: "English", label: "English test evidence" },
];

export type StudentRequirementStatus = "missing" | "uploaded" | "verified" | "attention";

export function getStudentDocumentRequestStatus(
  request: Pick<DocumentRequest, "status" | "dueDate">,
  now = Date.now(),
): DocumentRequest["status"] {
  return request.status === "Pending" && request.dueDate > 0 && request.dueDate < now
    ? "Overdue"
    : request.status;
}

export function getApplicationDocumentRequestRows(
  requests: DocumentRequest[],
  now = Date.now(),
): (DocumentRequest & { effectiveStatus: DocumentRequest["status"] })[] {
  return requests
    .map((request) => ({ ...request, effectiveStatus: getStudentDocumentRequestStatus(request, now) }))
    .sort((left, right) => {
      const leftReceived = left.effectiveStatus === "Received";
      const rightReceived = right.effectiveStatus === "Received";
      if (leftReceived !== rightReceived) return leftReceived ? 1 : -1;
      if (left.dueDate <= 0) return right.dueDate <= 0 ? left.createdAt - right.createdAt : 1;
      if (right.dueDate <= 0) return -1;
      return left.dueDate - right.dueDate;
    });
}

export function isStoredDocumentAvailable(fileUrl: unknown): boolean {
  if (typeof fileUrl !== "string" || !fileUrl.trim()) return false;
  try {
    const url = new URL(fileUrl);
    return url.protocol === "https:" && url.hostname !== "example.invalid";
  } catch {
    return false;
  }
}

export function getStudentRequirementStatus(
  documents: Pick<DocumentAsset, "documentType" | "status" | "updatedAt">[],
  type: DocumentAsset["documentType"],
): StudentRequirementStatus {
  const latest = documents
    .filter((document) => document.documentType === type)
    .reduce<typeof documents[number] | undefined>((current, document) =>
      !current || document.updatedAt > current.updatedAt ? document : current, undefined);

  if (!latest) return "missing";
  if (latest.status === "Rejected") return "attention";
  if (latest.status === "Verified") return "verified";
  return "uploaded";
}

export function getDocumentsPageMode(input: {
  isStudent: boolean;
  loading: boolean;
  hasStudent: boolean;
}): "loading" | "staff" | "unlinked" | "student" {
  if (!input.isStudent) return "staff";
  if (input.loading) return "loading";
  return input.hasStudent ? "student" : "unlinked";
}
