"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Clock3, FileCheck2, FileText, Search, ShieldCheck } from "lucide-react";
import type { DocumentRequest, Student } from "@/lib/types";
import { useDocuments } from "@/hooks/useDocuments";
import { useDocumentRequests } from "@/hooks/useDocumentRequests";
import { Input } from "@/components/ui/input";
import { cn, formatDateSafe } from "@/lib/utils";
import { getStudentDocumentRequestStatus, getStudentRequirementStatus, STUDENT_DOCUMENT_REQUIREMENTS } from "@/lib/student-portal/documents";

function statusStyle(status: string) {
  if (status === "Verified") return "bg-emerald-50 text-emerald-800";
  if (status === "Rejected") return "bg-rose-50 text-rose-800";
  return "bg-amber-50 text-amber-800";
}

function requestStatusStyle(status: DocumentRequest["status"]) {
  if (status === "Received") return "bg-emerald-50 text-emerald-800";
  if (status === "Submitted") return "bg-sky-50 text-sky-800";
  if (status === "Overdue") return "bg-rose-50 text-rose-800";
  return "bg-amber-50 text-amber-800";
}

export function StudentDocumentsWorkspace({ student }: { student: Student }) {
  const { documents, loading } = useDocuments(student.id);
  const { requests, loading: requestsLoading, error: requestsError } = useDocumentRequests(student.id);
  const [query, setQuery] = useState("");
  const filteredDocuments = useMemo(() => documents.filter((document) =>
    `${document.fileName} ${document.documentType} ${document.status}`.toLowerCase().includes(query.toLowerCase())
  ), [documents, query]);
  const verified = documents.filter((document) => document.status === "Verified").length;
  const checklist = STUDENT_DOCUMENT_REQUIREMENTS.map((item) => ({
    ...item,
    status: getStudentRequirementStatus(documents, item.type),
  }));
  const outstanding = checklist.filter((item) => item.status === "missing" || item.status === "attention").length;

  return <div className="mx-auto w-full max-w-[1400px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">My Documents</h1><p className="mt-1 text-sm text-slate-600">Review the files on your record and see what may still be needed.</p></div>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">{documents.length} on record</span>
        <span className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">{verified} verified</span>
        <span className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800">{outstanding} items to address</span>
      </div>
    </header>

    <section aria-labelledby="requested-documents-heading" className="rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-3 sm:px-5">
        <h2 id="requested-documents-heading" className="text-sm font-semibold text-slate-950">Requested by your adviser</h2>
        <p className="mt-0.5 text-xs text-slate-500">Items requested for your application, including their due dates.</p>
      </div>
      <div className="p-4 sm:p-5">
        {requestsLoading ? <div className="space-y-3" aria-label="Loading document requests">{[0, 1].map((item) => <div key={item} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}</div>
          : requestsError ? <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">Document requests could not be loaded. Refresh the page or contact your adviser.</p>
            : requests.length ? <div className="divide-y divide-slate-100">{requests.map((request) => {
              const status = getStudentDocumentRequestStatus(request);
              return <div key={request.id} className="flex min-w-0 flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><FileText className="size-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{request.documentType}</p><p className="mt-1 text-xs text-slate-500">Due {formatDateSafe(request.dueDate, "dd MMM yyyy")}</p></div>
                <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium", requestStatusStyle(status))}>{status}</span>
              </div>;
            })}</div>
              : <div className="rounded-lg bg-slate-50 px-4 py-5 text-center"><p className="text-sm font-medium text-slate-800">No document requests yet</p><p className="mt-1 text-xs text-slate-500">Your adviser will add requested items here.</p></div>}
        {requests.length > 0 && <div className="mt-4 flex flex-wrap items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-900"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue-700" /><p>Secure file upload is not enabled yet. <Link href="/dashboard/messages" className="font-medium text-blue-800 underline underline-offset-2">Message your adviser</Link> to arrange a secure way to provide these files.</p></div>}
      </div>
    </section>

    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,.7fr)]">
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div><h2 className="text-sm font-semibold text-slate-950">Files on your record</h2><p className="mt-0.5 text-xs text-slate-500">Status reflects the latest review by your adviser.</p></div>
          <label className="relative w-full sm:w-64"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents" className="h-9 rounded-lg border-slate-200 bg-slate-50 pl-9 text-sm" /></label>
        </div>
        <div className="p-4 sm:p-5">
          {loading ? <div className="space-y-3">{[0, 1, 2].map((item) => <div key={item} className="h-16 animate-pulse rounded-lg bg-slate-100" />)}</div>
            : filteredDocuments.length ? <div className="divide-y divide-slate-100">{filteredDocuments.map((document) => <div key={document.id} className="flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><FileText className="size-5" /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{document.fileName}</p><p className="mt-1 text-xs text-slate-500">{document.documentType} <span aria-hidden="true">·</span> Added {formatDateSafe(document.createdAt, "dd MMM yyyy")}</p></div>
              <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium", statusStyle(document.status))}>{document.status}</span>
            </div>)}</div>
            : <div className="flex min-h-48 flex-col items-center justify-center px-4 text-center"><span className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500"><FileText className="size-5" /></span><h3 className="mt-3 text-sm font-semibold text-slate-900">{query ? "No matching documents" : "No documents on record yet"}</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">{query ? "Try another name or document type." : "Your adviser will let you know when documents are needed and how to provide them."}</p></div>}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-3 sm:px-5"><h2 className="text-sm font-semibold text-slate-950">Preparation checklist</h2><p className="mt-0.5 text-xs text-slate-500">A general guide; requirements vary by institution.</p></div>
        <div className="space-y-1 p-3 sm:p-4">{checklist.map((item) => {
          const rejected = item.status === "attention";
          const verifiedStatus = item.status === "verified";
          const uploaded = item.status === "uploaded";
          return <div key={item.type} className="flex items-center gap-3 rounded-lg px-2 py-2.5">
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", rejected ? "bg-rose-50 text-rose-700" : verifiedStatus ? "bg-emerald-50 text-emerald-700" : uploaded ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500")}>{rejected ? <AlertCircle className="size-4" /> : verifiedStatus ? <Check className="size-4" /> : <Clock3 className="size-4" />}</span>
            <span className="min-w-0 flex-1 text-sm text-slate-800">{item.label}</span>
            <span className={cn("text-[11px] font-medium", rejected ? "text-rose-700" : verifiedStatus ? "text-emerald-700" : uploaded ? "text-amber-700" : "text-slate-500")}>{rejected ? "Needs attention" : verifiedStatus ? "Verified" : uploaded ? "Uploaded" : "Not on record"}</span>
          </div>;
        })}</div>
        <div className="mx-4 mb-4 flex gap-3 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-900 sm:mx-5"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue-700" /><p>Only share documents through the upload method provided by your adviser. Contact them if a file is missing or marked rejected.</p></div>
      </section>
    </div>

    <div className="flex items-start gap-3 rounded-xl bg-slate-100 p-4 text-sm text-slate-700"><FileCheck2 className="mt-0.5 size-4 shrink-0 text-slate-500" /><p>For help with a document, message your adviser or review your <a className="font-medium text-blue-700 underline underline-offset-2" href="/dashboard/messages">messages</a>.</p></div>
  </div>;
}
