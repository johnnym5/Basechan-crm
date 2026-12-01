export type LeadRecord = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  source?: string;
  sourceCategory?: "organic" | "in_organic";
  status?: string;
  stage?: string;
  businessType?: "B2B" | "B2C";
  isHot?: boolean;
  [key: string]: unknown;
};

export type LeadFilters = {
  query: string;
  sourceCategory: "all" | "organic" | "in_organic";
  stage: string;
  flaggedOnly: boolean;
  businessType: "all" | "B2B" | "B2C";
};

export function filterLeads<T extends LeadRecord>(leads: readonly T[], filters: LeadFilters): T[] {
  const query = filters.query.trim().toLocaleLowerCase();

  return leads.filter((lead) => {
    if (filters.sourceCategory !== "all" && lead.sourceCategory !== filters.sourceCategory) return false;
    if (filters.stage !== "all" && (lead.stage ?? lead.status) !== filters.stage) return false;
    if (filters.flaggedOnly && lead.isHot !== true) return false;
    if (filters.businessType !== "all" && lead.businessType !== filters.businessType) return false;

    if (!query) return true;
    return Object.values(lead).some((value) =>
      typeof value === "string" && value.toLocaleLowerCase().includes(query),
    );
  });
}

export function countLeadsBySource(leads: readonly LeadRecord[]) {
  return {
    all: leads.length,
    organic: leads.filter((lead) => lead.sourceCategory === "organic").length,
    in_organic: leads.filter((lead) => lead.sourceCategory === "in_organic").length,
  };
}

export function paginateLeads<T>(items: readonly T[], requestedPage: number, pageSize: number) {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.max(1, Math.ceil(items.length / safeSize));
  const page = Math.min(pageCount, Math.max(1, Math.floor(requestedPage)));
  const start = (page - 1) * safeSize;
  return { items: items.slice(start, start + safeSize), page, pageCount, total: items.length };
}
