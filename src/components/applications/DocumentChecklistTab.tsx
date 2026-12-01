"use client";

import { AlertCircle, Check, CheckCircle2, Clock3, FileCheck2, FileX2, UploadCloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocuments } from "@/hooks/useDocuments";
import { useDocumentRequests } from "@/hooks/useDocumentRequests";
import { formatDateSafe } from "@/lib/utils";
import { getApplicationDocumentRequestRows, getStudentRequirementStatus, STUDENT_DOCUMENT_REQUIREMENTS } from "@/lib/student-portal/documents";
import type { ApplicationDashboardRecord } from "./types";

interface DocumentChecklistTabProps { record: ApplicationDashboardRecord; }

const documentStatus = {
  Verified: { icon: CheckCircle2, classes: "bg-emerald-50 text-emerald-700" },
  Uploaded: { icon: Clock3, classes: "bg-amber-50 text-amber-700" },
  Rejected: { icon: FileX2, classes: "bg-rose-50 text-rose-700" },
};

export function DocumentChecklistTab({ record }: DocumentChecklistTabProps) {
  const { documents, loading, refresh } = useDocuments(record.studentId);
  const { requests, loading: requestsLoading, error: requestsError, refresh: refreshRequests } = useDocumentRequests(record.studentId);
  const requestRows = getApplicationDocumentRequestRows(requests);
  const checklist = STUDENT_DOCUMENT_REQUIREMENTS.map((requirement) => ({
    ...requirement,
    status: getStudentRequirementStatus(documents, requirement.type),
  }));
  const verified = checklist.filter((item) => item.status === "verified").length;
  const needsReview = checklist.filter((item) => item.status === "uploaded").length;
  const rejected = checklist.filter((item) => item.status === "attention").length;
  const missing = checklist.filter((item) => item.status === "missing").length;

  return <div className="space-y-5">
    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="flex items-start gap-3"><div className="flex size-10 items-center justify-center rounded-full bg-blue-50 text-blue-700"><FileCheck2 className="size-5" /></div><div><h3 className="text-lg font-semibold text-slate-950">Student Documents</h3><p className="mt-1 text-sm text-slate-600">Common preparation checklist and stored files for {record.studentName}.</p></div></div>
        <div className="flex flex-wrap gap-2"><Badge className="rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-50">{verified} verified</Badge><Badge className="rounded-full bg-amber-50 text-amber-800 hover:bg-amber-50">{needsReview} awaiting review</Badge><Badge className="rounded-full bg-slate-100 text-slate-700 hover:bg-slate-100">{missing} missing</Badge>{rejected > 0 && <Badge className="rounded-full bg-rose-50 text-rose-700 hover:bg-rose-50">{rejected} needs attention</Badge>}</div>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">General study-abroad guidance only. Requirements vary by institution, program, and visa route.</p>
    </section>

    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-3"><h4 className="text-sm font-semibold text-slate-900">Preparation checklist</h4><p className="mt-1 text-xs text-slate-500">Status is based on the latest stored document of each type.</p></div>
      <div className="grid gap-2 sm:grid-cols-2">
        {checklist.map((item) => {
          const config = {
            missing: { label: "Not on record", icon: AlertCircle, classes: "bg-slate-100 text-slate-600" },
            uploaded: { label: "Uploaded", icon: Clock3, classes: "bg-amber-50 text-amber-700" },
            verified: { label: "Verified", icon: Check, classes: "bg-emerald-50 text-emerald-700" },
            attention: { label: "Needs attention", icon: FileX2, classes: "bg-rose-50 text-rose-700" },
          }[item.status];
          const Icon = config.icon;
          return <div key={item.type} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-3">
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${config.classes}`}><Icon className="size-4" /></span>
            <span className="min-w-0 flex-1 text-sm text-slate-800">{item.label}</span>
            <span className="shrink-0 text-xs font-medium text-slate-600">{config.label}</span>
          </div>;
        })}
      </div>
    </section>

    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h4 className="text-sm font-semibold text-slate-900">Requested documents</h4><p className="mt-1 text-xs text-slate-500">Requirements requested by staff for this student record.</p></div><div className="flex items-center gap-2"><Badge className="rounded-full bg-slate-100 text-slate-700">{requestRows.length} requests</Badge><Button variant="outline" size="sm" onClick={() => { void refresh(); void refreshRequests(); }} className="rounded-full">Refresh</Button></div></div>
      {requestsLoading ? <div className="space-y-2">{[0, 1].map((item) => <div key={item} className="h-14 animate-pulse rounded-2xl bg-slate-100" />)}</div>
        : requestsError ? <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">Document requests could not be loaded. Refresh to try again.</p>
          : requestRows.length === 0 ? <p className="rounded-2xl bg-slate-50 px-4 py-7 text-center text-sm text-slate-500">No document requests have been added for this student.</p>
            : <div className="divide-y divide-slate-100">{requestRows.map((request) => {
              const requestClass = request.effectiveStatus === "Received" ? "bg-emerald-50 text-emerald-800" : request.effectiveStatus === "Overdue" ? "bg-rose-50 text-rose-800" : request.effectiveStatus === "Submitted" ? "bg-sky-50 text-sky-800" : "bg-amber-50 text-amber-800";
              return <article key={request.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><FileCheck2 className="size-4" /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-slate-900">{request.documentType}</p><p className="mt-1 text-xs text-slate-500">Due {formatDateSafe(request.dueDate, "MMM d, yyyy")} · Requested by {request.requestedBy}</p></div><Badge className={`rounded-full ${requestClass}`}>{request.effectiveStatus}</Badge></article>;
            })}</div>}
    </section>

    <div className="flex items-center justify-between"><h4 className="text-sm font-semibold text-slate-900">Documents on file</h4></div>
    {loading ? <p className="rounded-2xl bg-white px-4 py-8 text-center text-sm text-slate-500 ring-1 ring-slate-200">Loading documents…</p> : documents.length === 0 ? <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No stored documents are linked to this student.</p> : <div className="space-y-2">{documents.map((document) => {
      const config = documentStatus[document.status];
      const Icon = config.icon;
      return <article key={document.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
        <div className="flex min-w-0 items-center gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><FileCheck2 className="size-4" /></div><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{document.fileName}</p><p className="mt-1 text-xs text-slate-500">{document.documentType} · Added {formatDateSafe(document.createdAt, "MMM d, yyyy")} · {document.uploadedBy}</p></div></div>
        <Badge className={`rounded-full ${config.classes}`}><Icon className="mr-1 size-3.5" />{document.status}</Badge>
      </article>;
    })}</div>}

    <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600"><UploadCloud className="mt-0.5 size-4 shrink-0" /><span>Uploads are unavailable until a file-storage provider is configured. No file is accepted or marked uploaded here.</span></div>
    <p className="flex items-center gap-2 text-xs text-slate-500"><AlertCircle className="size-3.5" />File upload is not configured in this static-hosted version. Request files through the approved agency process.</p>
  </div>;
}
