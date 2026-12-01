import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  dbOps: { getAll: vi.fn(), save: vi.fn() },
  createLead: vi.fn(),
  getLeads: vi.fn(),
  getCurrentTrustedIdentity: vi.fn(),
}));

vi.mock("@/lib/db", () => ({ dbOps: mocks.dbOps }));
vi.mock("@/app/dashboard/leads-management/leadService", () => ({
  leadService: { createLead: mocks.createLead, getLeads: mocks.getLeads },
}));
vi.mock("@/lib/security/client-identity", () => ({
  getCurrentTrustedIdentity: mocks.getCurrentTrustedIdentity,
}));

import { importLeads, mapImportRows, parseWorkbook, type SheetPreview } from "./excel-import-service";
import * as XLSX from "xlsx";

const sheets: SheetPreview[] = [{
  sheetName: "Counselor A",
  type: "data",
  totalRawRows: 3,
  rows: [
    { rowIndex: 1, name: "Existing", email: "existing@example.com", phone: "", course: "", fundingStatus: "", counselorName: "", channel: "", notes: "", stage: "New" },
    { rowIndex: 2, name: "New Student", email: "new@example.com", phone: "123", course: "Nursing", fundingStatus: "", counselorName: "Agent", channel: "Referral", notes: "Call", stage: "New" },
  ],
}];

describe("Excel lead import tenant boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCurrentTrustedIdentity.mockResolvedValue({ uid: "staff-a", role: "admin", agencyId: "agency-a", active: true });
    mocks.getLeads.mockResolvedValue([{ id: "old", agencyId: "agency-a", email: "existing@example.com" }]);
    mocks.createLead.mockImplementation(async (lead) => ({ ...lead, id: "created" }));
  });

  it("deduplicates against the trusted agency and creates accepted rows through the lead service", async () => {
    const progress: Array<{ processed: number; total: number }> = [];
    const result = await importLeads(sheets, "agency-a", "Staff", "students.xlsx", "B2C", (entry) => progress.push(entry));

    expect(result).toMatchObject({ imported: 1, skipped: 1, errors: 0, auditSaved: true });
    expect(progress.at(-1)).toMatchObject({ processed: 2, total: 2, imported: 1, skipped: 1 });
    expect(mocks.getLeads).toHaveBeenCalledOnce();
    expect(mocks.createLead).toHaveBeenCalledOnce();
    expect(mocks.createLead).toHaveBeenCalledWith(expect.objectContaining({
      name: "New Student", email: "new@example.com", agencyId: "agency-a", source: "Referral",
      country: "", businessModel: "B2C",
    }));
    expect(mocks.dbOps.save).toHaveBeenCalledWith("import_batches", expect.objectContaining({
      agencyId: "agency-a", importedBy: "staff-a", importedCount: 1, skippedCount: 1,
    }));
    expect(mocks.dbOps.getAll).not.toHaveBeenCalled();
  });

  it("returns successful row counts when only the import audit write fails", async () => {
    mocks.dbOps.save.mockRejectedValueOnce(new Error("audit store unavailable"));

    const result = await importLeads(sheets, "agency-a", "Staff", "students.xlsx");

    expect(result).toMatchObject({ imported: 1, skipped: 1, errors: 0, auditSaved: false });
    expect(mocks.createLead).toHaveBeenCalledOnce();
  });

  it("maps common CRM headers independent of their order and preserves country and business type", () => {
    const rows = mapImportRows(
      ["Email Address", "Mobile Number", "Full Name", "Country", "Program", "Lead Source", "Business Type"],
      [["STUDENT@example.com", "+44 7700 900123", "Alex Student", "United Kingdom", "Nursing", "Website", "B2B"]],
    );

    expect(rows[0]).toMatchObject({
      rowIndex: 2,
      name: "Alex Student",
      email: "student@example.com",
      phone: "+447700900123",
      country: "United Kingdom",
      course: "Nursing",
      channel: "Website",
      businessModel: "B2B",
      validationErrors: [],
    });
  });

  it("keeps invalid import rows visible with row-numbered validation reasons", () => {
    const rows = mapImportRows(["Full Name", "Email Address"], [["", "wrong"], ["No contact", ""]]);

    expect(rows).toHaveLength(2);
    expect(rows[0].rowIndex).toBe(2);
    expect(rows[0].validationErrors).toEqual(expect.arrayContaining([
      "Name must contain at least 2 characters.",
      "Email address is not valid.",
    ]));
    expect(rows[1].validationErrors).toContain("Add an email address or phone number.");
  });

  it("rejects supplied stage and business type values it cannot map safely", () => {
    const rows = mapImportRows(
      ["Full Name", "Email", "Stage", "Business Type"],
      [["Morgan Lead", "morgan@example.com", "Awaiting CAS", "Partner"]],
    );

    expect(rows[0].validationErrors).toEqual(expect.arrayContaining([
      "Unsupported lead stage: Awaiting CAS.",
      "Unsupported business type: PARTNER. Use B2B or B2C.",
    ]));
  });

  it("preserves the Converted stage when importing accepted leads", async () => {
    const convertedSheet: SheetPreview[] = [{
      sheetName: "Converted Leads",
      type: "data",
      totalRawRows: 2,
      rows: [{
        rowIndex: 2, name: "Converted Applicant", email: "converted@example.com", phone: "",
        country: "", course: "", fundingStatus: "", counselorName: "", channel: "",
        notes: "", stage: "Converted", validationErrors: [], duplicate: false,
      }],
    }];

    await importLeads(convertedSheet, "agency-a", "Staff", "converted.xlsx");

    expect(mocks.createLead).toHaveBeenCalledWith(expect.objectContaining({
      name: "Converted Applicant", status: "Converted",
    }));
  });

  it("does not infer an international dialing code for phone numbers", () => {
    const rows = mapImportRows(["Full Name", "Phone Number"], [["Sam Applicant", "08012345678"]]);
    expect(rows[0].phone).toBe("08012345678");
  });

  it("normalizes numeric Excel phone cells without corrupting scientific notation", () => {
    const rows = mapImportRows(
      ["Full Name", "Email", "Phone"],
      [
        ["Ada Applicant", "", 8012345678],
        ["Ben Applicant", "ben@example.com", "8.012345678E+9"],
      ],
    );

    expect(rows[0]).toMatchObject({ phone: "8012345678", validationErrors: [] });
    expect(rows[1].phone).toBe("");
    expect(rows[1].validationErrors).toContain(
      "Phone number is not in a supported format. Format this spreadsheet cell as text and review the number.",
    );
  });

  it("parses a generic workbook from header names rather than organization or sheet names", async () => {
    const sheet = XLSX.utils.aoa_to_sheet([
      ["Full Name", "Email Address", "Phone Number", "Country", "Lead Source", "Business Type"],
      ["Amina Yusuf", "amina@example.com", "08012345678", "Ghana", "Partner", "B2B"],
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Contacts");
    const bytes = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
    const file = new File([bytes], "contacts.xlsx");

    const parsed = await parseWorkbook(file);

    expect(parsed.sheets[0]).toMatchObject({
      sheetName: "Contacts",
      type: "data",
      rows: [{
        rowIndex: 2,
        name: "Amina Yusuf",
        email: "amina@example.com",
        phone: "08012345678",
        country: "Ghana",
        channel: "Partner",
        businessModel: "B2B",
        validationErrors: [],
      }],
    });
    expect(mocks.createLead).not.toHaveBeenCalled();
    expect(mocks.dbOps.save).not.toHaveBeenCalled();
  });

  it("rejects invalid rows without writing them and returns a correction reason", async () => {
    const invalidSheet: SheetPreview[] = [{
      sheetName: "Imported Contacts",
      type: "data",
      totalRawRows: 2,
      rows: [{
        rowIndex: 2,
        name: "",
        email: "",
        phone: "",
        course: "",
        fundingStatus: "",
        counselorName: "",
        channel: "",
        notes: "",
        stage: "New",
        validationErrors: ["Name must contain at least 2 characters."],
      }],
    }];

    const result = await importLeads(invalidSheet, "agency-a", "Staff", "contacts.xlsx");

    expect(result).toMatchObject({ imported: 0, errors: 1 });
    expect(result.rejectedRows).toEqual([{
      sheetName: "Imported Contacts",
      rowIndex: 2,
      reasons: ["Name must contain at least 2 characters."],
    }]);
    expect(mocks.createLead).not.toHaveBeenCalled();
  });

  it("rejects a mismatched agency argument before any import write", async () => {
    await expect(importLeads(sheets, "agency-b", "Staff", "students.xlsx")).rejects.toThrow(/agency/i);

    expect(mocks.createLead).not.toHaveBeenCalled();
    expect(mocks.dbOps.save).not.toHaveBeenCalled();
  });

  it("does not write when trusted claims are missing", async () => {
    mocks.getCurrentTrustedIdentity.mockResolvedValue(null);

    await expect(importLeads(sheets, "agency-a", "Staff", "students.xlsx")).rejects.toThrow(/active agency/i);

    expect(mocks.createLead).not.toHaveBeenCalled();
    expect(mocks.dbOps.save).not.toHaveBeenCalled();
  });
});
