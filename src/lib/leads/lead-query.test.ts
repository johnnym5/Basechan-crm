import { describe, expect, it } from "vitest";
import {
  countLeadsBySource,
  filterLeads,
  paginateLeads,
  type LeadFilters,
  type LeadRecord,
} from "./lead-query";

const leads: LeadRecord[] = [
  { id: "1", name: "Ada Okafor", email: "ada@example.com", source: "Referral", sourceCategory: "organic", status: "Qualified", businessType: "B2C", isHot: true },
  { id: "2", name: "Ben Mensah", email: "ben@example.com", source: "Website", sourceCategory: "organic", status: "New", businessType: "B2B", isHot: false },
  { id: "3", name: "Chika Bello", email: "chika@example.com", source: "Legacy Import", status: "New", businessType: "B2C", isHot: false },
];

const defaultFilters: LeadFilters = {
  query: "",
  sourceCategory: "all",
  stage: "all",
  flaggedOnly: false,
  businessType: "all",
};

describe("lead query helpers", () => {
  it("filters by source and combined criteria", () => {
    const result = filterLeads(leads, {
      ...defaultFilters,
      query: "ADA",
      sourceCategory: "organic",
      stage: "Qualified",
      flaggedOnly: true,
      businessType: "B2C",
    });

    expect(result.map((lead) => lead.id)).toEqual(["1"]);
  });

  it("keeps unclassified legacy leads in All only", () => {
    expect(filterLeads(leads, defaultFilters).map((lead) => lead.id)).toEqual(["1", "2", "3"]);
    expect(filterLeads(leads, { ...defaultFilters, sourceCategory: "organic" }).map((lead) => lead.id)).toEqual(["1", "2"]);
  });

  it("counts only explicitly classified source categories", () => {
    expect(countLeadsBySource(leads)).toEqual({ all: 3, organic: 2, in_organic: 0 });
  });

  it("clamps pagination when the result set shrinks", () => {
    expect(paginateLeads([1, 2, 3], 9, 2)).toEqual({ items: [3], page: 2, pageCount: 2, total: 3 });
    expect(paginateLeads([], 9, 2)).toEqual({ items: [], page: 1, pageCount: 1, total: 0 });
  });

  it("supports the Leads page sizes without dropping records", () => {
    const records = Array.from({ length: 120 }, (_, index) => index);
    expect(paginateLeads(records, 1, 25).items).toHaveLength(25);
    expect(paginateLeads(records, 1, 50).items).toHaveLength(50);
    expect(paginateLeads(records, 1, 100).items).toHaveLength(100);
  });
});
