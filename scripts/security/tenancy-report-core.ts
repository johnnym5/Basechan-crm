export const FIRESTORE_AUDIT_PATHS = [
  "users",
  "students",
  "tasks",
  "activities",
  "documents",
  "settings",
  "schools",
  "invoices",
  "notices",
  "messages",
  "branches",
  "system_logs",
  "leads",
  "documentRequests",
  "serviceRequests",
  "commissionRules",
  "commissionRecords",
  "payments",
  "schoolSearchLogs",
  "attendance",
  "tracking_tokens",
  "import_batches",
  "applications",
  "counsellingSessions",
  "counselling",
  "chatRooms",
  "leads/{leadId}/transferHistory",
] as const;

export interface CollectionTenancyCount {
  collection: string;
  documentCount: number;
  validAgencyIdCount: number;
  missingAgencyIdCount: number;
  invalidAgencyIdCount: number;
}

export interface TenancyReport {
  collections: CollectionTenancyCount[];
}

export type TenancyReportInput = Record<string, readonly Record<string, unknown>[]>;

export function buildTenancyReport(input: TenancyReportInput): TenancyReport {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Tenancy report input must be a collection map.");
  }

  const unexpectedPath = Object.keys(input).find((path) => !FIRESTORE_AUDIT_PATHS.includes(path as (typeof FIRESTORE_AUDIT_PATHS)[number]));
  if (unexpectedPath) throw new Error("Unexpected collection path in tenancy report input.");

  const collections = Object.entries(input).sort(([left], [right]) => left.localeCompare(right)).map(([collection, records]) => {
    if (!Array.isArray(records)) throw new TypeError("Tenancy report collection values must be arrays.");

    let validAgencyIdCount = 0;
    let missingAgencyIdCount = 0;
    let invalidAgencyIdCount = 0;

    for (const record of records) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        invalidAgencyIdCount += 1;
        continue;
      }

      if (!Object.prototype.hasOwnProperty.call(record, "agencyId") || record.agencyId === null || record.agencyId === undefined) {
        missingAgencyIdCount += 1;
      } else if (typeof record.agencyId === "string" && record.agencyId.trim().length > 0) {
        validAgencyIdCount += 1;
      } else {
        invalidAgencyIdCount += 1;
      }
    }

    return {
      collection,
      documentCount: records.length,
      validAgencyIdCount,
      missingAgencyIdCount,
      invalidAgencyIdCount,
    };
  });

  return { collections };
}
