import type { ServiceRequest } from "@/lib/types";

export function getStudentServiceRequests(requests: ServiceRequest[], studentId: string, agencyId?: string): ServiceRequest[] {
  if (!studentId) return [];
  return requests
    .filter((request) => request.studentId === studentId && (!agencyId || request.agencyId === agencyId))
    .sort((left, right) => right.createdAt - left.createdAt);
}

export function getServiceRequestState(status: ServiceRequest["status"]): "submitted" | "in-progress" | "complete" | "cancelled" {
  switch (status) {
    case "In Progress": return "in-progress";
    case "Fulfilled": return "complete";
    case "Cancelled": return "cancelled";
    default: return "submitted";
  }
}

export type ServiceRequestDetails = Record<string, string | boolean>;

const requestFields: Record<ServiceRequest["type"], string[]> = {
  Accommodation: ["accommodationType", "universityId", "budget", "arrivalDate"],
  Travel: ["airport", "arrivalDate", "pickupRequired", "insuranceRequired"],
  Visa: ["destinationCountry"],
};

export function normalizeServiceRequestDetails(
  type: ServiceRequest["type"],
  input: Record<string, unknown>,
): ServiceRequestDetails {
  const output: ServiceRequestDetails = {};
  for (const field of requestFields[type]) {
    const value = input[field];
    if (field === "pickupRequired" || field === "insuranceRequired") {
      output[field] = value === true || value === "on";
      continue;
    }
    if (typeof value !== "string") continue;
    const normalized = value.trim();
    if (normalized.length > 300) throw new Error(`${field} is too long.`);
    if (field === "arrivalDate" && normalized) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) throw new Error("Enter a valid arrival date.");
      const [year, month, day] = normalized.split("-").map(Number);
      const date = new Date(year, month - 1, day);
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        throw new Error("Enter a valid arrival date.");
      }
      if (date.getTime() < new Date(new Date().toDateString()).getTime()) throw new Error("Arrival date cannot be in the past.");
    }
    output[field] = normalized;
  }
  if ((type === "Accommodation" || type === "Travel") && !output.arrivalDate) {
    throw new Error("An arrival date is required.");
  }
  if (type === "Accommodation" && !["Single", "Shared", "Homestay", "Family"].includes(String(output.accommodationType || ""))) {
    throw new Error("Choose a valid accommodation type.");
  }
  return output;
}
