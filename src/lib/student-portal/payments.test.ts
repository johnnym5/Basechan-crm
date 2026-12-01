import { describe, expect, it } from "vitest";
import type { Invoice } from "@/lib/types";
import { getStudentInvoiceDueDate, summarizeStudentInvoices } from "./payments";

const invoice = (id: string, overrides: Partial<Invoice> = {}): Invoice => ({
  id,
  agencyId: "agency",
  schoolId: "school",
  studentId: "student-1",
  amount: 100,
  currency: "GBP",
  type: "Tuition",
  status: "Unpaid",
  dueDate: 1,
  paidAmount: 0,
  createdAt: 1,
  updatedAt: 1,
  ...overrides,
});

describe("summarizeStudentInvoices", () => {
  it("returns an empty ledger summary", () => {
    expect(summarizeStudentInvoices([])).toEqual([]);
  });

  it("summarizes mixed paid, partial, and unpaid invoices by currency", () => {
    expect(summarizeStudentInvoices([
      invoice("paid", { status: "Paid", paidAmount: 100 }),
      invoice("partial", { status: "Partial", paidAmount: 25 }),
      invoice("usd", { currency: "USD", amount: 40 }),
    ])).toEqual([
      { currency: "GBP", invoiceCount: 2, invoiced: 200, paid: 125, outstanding: 75 },
      { currency: "USD", invoiceCount: 1, invoiced: 40, paid: 0, outstanding: 40 },
    ]);
  });

  it("handles missing amounts, paid totals, and dates without producing invalid balances", () => {
    const incomplete = invoice("incomplete", { amount: Number.NaN, paidAmount: Number.NaN, dueDate: Number.NaN, status: "Paid" });
    expect(summarizeStudentInvoices([incomplete])).toEqual([
      { currency: "GBP", invoiceCount: 1, invoiced: 0, paid: 0, outstanding: 0 },
    ]);
  });
});

describe("getStudentInvoiceDueDate", () => {
  it("omits missing, zero, and invalid due dates while preserving valid timestamps", () => {
    expect(getStudentInvoiceDueDate(invoice("missing", { dueDate: undefined as unknown as number }))).toBeNull();
    expect(getStudentInvoiceDueDate(invoice("zero", { dueDate: 0 }))).toBeNull();
    expect(getStudentInvoiceDueDate(invoice("invalid", { dueDate: Number.NaN }))).toBeNull();
    expect(getStudentInvoiceDueDate(invoice("valid", { dueDate: 1234 }))).toBe(1234);
  });
});
