"use client";

import { useMemo, useState } from "react";
import { CreditCard, FileText, RefreshCw, WalletCards } from "lucide-react";
import type { Student } from "@/lib/types";
import { useInvoices } from "@/hooks/useInvoices";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateSafe } from "@/lib/utils";
import { getStudentInvoiceDueDate, summarizeStudentInvoices } from "@/lib/student-portal/payments";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-GB")}`;
  }
}

const statusTone = {
  Paid: "bg-emerald-50 text-emerald-800",
  Partial: "bg-blue-50 text-blue-800",
  Unpaid: "bg-amber-50 text-amber-800",
} as const;

export function StudentPaymentsWorkspace({ students }: { students: Student[] }) {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || "");
  const student = students.find((record) => record.id === selectedStudentId) || students[0];
  const { invoices, loading, refresh } = useInvoices(student?.id);
  const summaries = useMemo(() => summarizeStudentInvoices(invoices), [invoices]);
  const orderedInvoices = useMemo(() => [...invoices].sort((a, b) => b.createdAt - a.createdAt), [invoices]);

  if (!student) return null;

  return <div className="mx-auto w-full max-w-[1200px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">Payments</h1><p className="mt-1 text-sm text-slate-600">Read-only invoice and payment records for your linked profile.</p></div>
      {students.length > 1 && <Select value={student.id} onValueChange={setSelectedStudentId}><SelectTrigger className="h-9 w-full rounded-lg border-slate-200 text-xs sm:w-64"><SelectValue placeholder="Choose student" /></SelectTrigger><SelectContent>{students.map((record) => <SelectItem key={record.id} value={record.id}>{record.name}</SelectItem>)}</SelectContent></Select>}
      <Button type="button" variant="outline" size="sm" onClick={() => void refresh()} className="h-9 rounded-lg border-slate-200 text-xs"><RefreshCw className="mr-2 size-3.5" />Refresh</Button>
    </header>

    {loading ? <section className="flex min-h-52 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-500"><RefreshCw className="size-4 animate-spin" />Loading payment records</section>
      : invoices.length ? <>
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {summaries.map((summary) => <article key={summary.currency} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-600">{summary.currency} ledger</span><WalletCards className="size-4 text-blue-700" /></div>
            <p className="mt-4 text-xs text-slate-500">Outstanding balance</p><p className="mt-1 text-2xl font-semibold text-slate-950">{formatMoney(summary.outstanding, summary.currency)}</p>
            <div className="mt-4 flex justify-between gap-3 border-t border-slate-100 pt-3 text-xs"><span className="text-slate-500">Paid {formatMoney(summary.paid, summary.currency)}</span><span className="text-slate-500">{summary.invoiceCount} invoice{summary.invoiceCount === 1 ? "" : "s"}</span></div>
          </article>)}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-3 sm:px-5"><h2 className="text-sm font-semibold text-slate-950">Invoice history</h2><p className="mt-0.5 text-xs text-slate-500">Payment status and recorded amounts from your student account.</p></div>
          <div className="divide-y divide-slate-100">
            {orderedInvoices.map((invoice) => {
              const amount = Number.isFinite(invoice.amount) ? Math.max(0, invoice.amount) : 0;
              const paid = invoice.status === "Paid" ? amount : Math.min(amount, Number.isFinite(invoice.paidAmount) ? Math.max(0, invoice.paidAmount) : 0);
              const currency = invoice.currency || "Unknown";
              const knownStatus = Object.prototype.hasOwnProperty.call(statusTone, invoice.status);
              const statusLabel = knownStatus ? invoice.status : "Review";
              const statusClass = knownStatus ? statusTone[invoice.status] : "bg-slate-100 text-slate-700";
              const dueDate = getStudentInvoiceDueDate(invoice);
              return <article key={invoice.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
                <div className="flex min-w-0 items-start gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><FileText className="size-4" /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-medium text-slate-900">{invoice.type || "Invoice"}</h3><Badge className={`rounded-full border-0 px-2.5 py-0.5 text-[10px] ${statusClass}`}>{statusLabel}</Badge></div><p className="mt-1 text-xs text-slate-500">Invoice {invoice.id.slice(0, 8).toUpperCase()}{dueDate !== null ? ` · Due ${formatDateSafe(dueDate, "dd MMM yyyy")}` : " · Due date not set"}</p>{invoice.description && <p className="mt-1 text-xs leading-5 text-slate-600">{invoice.description}</p>}{invoice.paymentReference && <p className="mt-1 text-xs text-slate-500">Reference: {invoice.paymentReference}</p>}</div></div>
                <div className="flex items-center gap-4 pl-12 text-xs sm:pl-0"><span className="text-slate-500">Paid <strong className="font-medium text-slate-800">{formatMoney(paid, currency)}</strong></span><span className="text-slate-500">Total <strong className="font-semibold text-slate-950">{formatMoney(amount, currency)}</strong></span></div>
              </article>;
            })}
          </div>
        </section>
        <p className="flex items-start gap-2 text-xs leading-5 text-slate-500"><CreditCard className="mt-0.5 size-4 shrink-0" />This page displays recorded invoices only. Contact your adviser or finance team for payment instructions; no payment is processed here.</p>
      </> : <section className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-5 text-center"><span className="flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-700"><WalletCards className="size-5" /></span><h2 className="mt-3 text-sm font-semibold text-slate-900">No payment records yet</h2><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Invoices and payment updates linked to your student account will appear here.</p></section>}
  </div>;
}
