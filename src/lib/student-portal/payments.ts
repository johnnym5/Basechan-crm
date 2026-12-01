import type { Invoice } from "@/lib/types";

export interface StudentInvoiceSummary {
  currency: string;
  invoiceCount: number;
  invoiced: number;
  paid: number;
  outstanding: number;
}

function safeAmount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function getStudentInvoiceDueDate(invoice: Pick<Invoice, "dueDate">): number | null {
  return typeof invoice.dueDate === "number" && Number.isFinite(invoice.dueDate) && invoice.dueDate > 0
    ? invoice.dueDate
    : null;
}

export function summarizeStudentInvoices(invoices: Invoice[]): StudentInvoiceSummary[] {
  const summaries = new Map<string, StudentInvoiceSummary>();

  for (const invoice of invoices) {
    const currency = String(invoice.currency || "Unknown").toUpperCase();
    const amount = safeAmount(invoice.amount);
    const paid = invoice.status === "Paid" ? amount : Math.min(amount, safeAmount(invoice.paidAmount));
    const summary = summaries.get(currency) || { currency, invoiceCount: 0, invoiced: 0, paid: 0, outstanding: 0 };
    summary.invoiceCount += 1;
    summary.invoiced += amount;
    summary.paid += paid;
    summary.outstanding += Math.max(0, amount - paid);
    summaries.set(currency, summary);
  }

  return Array.from(summaries.values()).sort((left, right) => left.currency.localeCompare(right.currency));
}
