"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { CalendarClock, ExternalLink, FileText, Loader2, Plus, Trash2 } from "lucide-react";
import type { DocumentAsset, DocumentRequest, Student } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useDocuments } from "@/hooks/useDocuments";
import { useDocumentRequests } from "@/hooks/useDocumentRequests";
import { useToast } from "@/hooks/use-toast";
import { canUpdateStudent } from "@/lib/security/student-access";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateSafe } from "@/lib/utils";

interface DocumentsTabProps {
  student: Student;
}

const requestRoles = new Set(["admin", "superadmin", "counselor", "operations"]);
const adminRoles = new Set(["admin", "superadmin"]);
const documentTypes = ["Passport", "Transcript", "SOP", "CV", "LOR", "POF", "TB", "English", "Other"] as const;
const statusStyles: Record<DocumentRequest["status"], string> = {
  Pending: "bg-amber-100 text-amber-900",
  Submitted: "bg-sky-100 text-sky-900",
  Received: "bg-emerald-100 text-emerald-900",
  Overdue: "bg-rose-100 text-rose-900",
};

export function DocumentsTab({ student }: DocumentsTabProps) {
  const { trustedIdentity } = useAuth();
  const { documents, loading: documentsLoading, updateDocument } = useDocuments(student.id);
  const {
    requests,
    loading: requestsLoading,
    error: requestsError,
    addRequest,
    updateRequest,
    deleteRequest,
  } = useDocumentRequests(student.id);
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [documentType, setDocumentType] = useState<string>("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const canCreate = !!trustedIdentity && requestRoles.has(trustedIdentity.role);
  const canDelete = !!trustedIdentity && adminRoles.has(trustedIdentity.role);
  const canManageStatus = !!trustedIdentity && canUpdateStudent(student, trustedIdentity);
  const canMarkOwnRequest = !!trustedIdentity && (
    (trustedIdentity.role === "student" && student.userId === trustedIdentity.uid)
    || (trustedIdentity.role === "parent" && student.parentId === trustedIdentity.uid)
  );

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!documentType || !dueDate) return;
    setSaving(true);
    try {
      await addRequest({ studentId: student.id, documentType, dueDate: new Date(`${dueDate}T23:59:59`).getTime() });
      setDocumentType("");
      setDueDate("");
      setDialogOpen(false);
      toast({ title: "Document requested", description: "The request is saved locally and queued to sync." });
    } catch (error) {
      toast({ variant: "destructive", title: "Request not saved", description: error instanceof Error ? error.message : "Try again." });
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (request: DocumentRequest, status: DocumentRequest["status"]) => {
    try {
      await updateRequest(request.id, { status });
      toast({ title: "Request updated", description: "The status is saved locally and queued to sync." });
    } catch (error) {
      toast({ variant: "destructive", title: "Status not changed", description: error instanceof Error ? error.message : "Try again." });
    }
  };

  const removeRequest = async (request: DocumentRequest) => {
    try {
      await deleteRequest(request.id);
      toast({ title: "Request deleted", description: "The deletion is saved locally and queued to sync." });
    } catch (error) {
      toast({ variant: "destructive", title: "Request not deleted", description: error instanceof Error ? error.message : "Try again." });
    }
  };

  const changeDocumentStatus = async (document: DocumentAsset, status: DocumentAsset["status"]) => {
    try {
      await updateDocument(document.id, { status });
      toast({ title: "Document status updated", description: `Marked ${document.fileName} as ${status}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Status not changed", description: error instanceof Error ? error.message : "Try again." });
    }
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Document requests</h2>
            <p className="text-sm text-muted-foreground">Track requested paperwork and its due date.</p>
          </div>
          {canCreate && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="rounded-full" size="sm"><Plus className="mr-2 h-4 w-4" />Request document</Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl sm:max-w-md">
                <form onSubmit={submitRequest} className="space-y-5">
                  <DialogHeader>
                    <DialogTitle>Request a document</DialogTitle>
                    <DialogDescription>This request will be linked to {student.name} and synced when online.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Label htmlFor="requested-document-type">Document type</Label>
                    <Select value={documentType} onValueChange={setDocumentType}>
                      <SelectTrigger id="requested-document-type"><SelectValue placeholder="Choose a document" /></SelectTrigger>
                      <SelectContent>{documentTypes.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="document-due-date">Due date</Label>
                    <Input id="document-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" className="rounded-full" onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button type="submit" className="rounded-full" disabled={saving || !documentType}>
                      {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save request
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {requestsError && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">Could not load document requests. Try refreshing the page.</p>}
        {requestsLoading ? <LoadingRows /> : requests.length === 0 ? (
          <EmptyState>No document requests yet.</EmptyState>
        ) : (
          <div className="divide-y rounded-2xl bg-card px-4 ring-1 ring-border">
            {requests.map((request) => (
              <div key={request.id} className="flex flex-wrap items-center gap-3 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><FileText className="h-5 w-5" /></div>
                <div className="min-w-36 flex-1">
                  <p className="font-medium text-foreground">{request.documentType}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarClock className="h-3.5 w-3.5" />Due {formatDateSafe(request.dueDate, "MMM d, yyyy")}</p>
                </div>
                <Badge className={`rounded-full ${statusStyles[request.status]}`}>{request.status}</Badge>
                {canMarkOwnRequest && (request.status === "Pending" || request.status === "Overdue") ? (
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => void changeStatus(request, "Submitted")}>Mark submitted</Button>
                ) : canManageStatus ? (
                  <Select value={request.status} onValueChange={(value) => void changeStatus(request, value as DocumentRequest["status"])}>
                    <SelectTrigger aria-label={`Update ${request.documentType} status`} className="h-9 w-36 rounded-full"><SelectValue /></SelectTrigger>
                    <SelectContent>{(["Pending", "Submitted", "Received", "Overdue"] as const).map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
                  </Select>
                ) : null}
                {canDelete && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon" variant="ghost" aria-label={`Delete ${request.documentType} request`} className="rounded-full text-destructive"><Trash2 className="h-4 w-4" /></Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-2xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this request?</AlertDialogTitle>
                        <AlertDialogDescription>The {request.documentType} request will be removed from the local record and queued for sync.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                        <AlertDialogAction className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => void removeRequest(request)}>Delete request</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Uploaded documents</h2>
          <p className="text-sm text-muted-foreground">Files already stored for this student.</p>
        </div>
        {documentsLoading ? <LoadingRows /> : documents.length === 0 ? (
          <EmptyState>There are no stored documents for this student.</EmptyState>
        ) : (
          <div className="divide-y rounded-2xl bg-card px-4 ring-1 ring-border">
            {documents.map((document) => <DocumentRow key={document.id} document={document} canUpdate={canManageStatus} onStatusChange={changeDocumentStatus} />)}
          </div>
        )}
        <p className="text-xs text-muted-foreground">File upload is unavailable until secure file storage is configured.</p>
      </section>
    </div>
  );
}

function DocumentRow({ document, canUpdate, onStatusChange }: {
  document: DocumentAsset;
  canUpdate: boolean;
  onStatusChange: (document: DocumentAsset, status: DocumentAsset["status"]) => void;
}) {
  const statusTone = document.status === "Verified" ? "bg-emerald-100 text-emerald-900" : document.status === "Rejected" ? "bg-rose-100 text-rose-900" : "bg-slate-100 text-slate-800";
  return (
    <div className="flex flex-wrap items-center gap-3 py-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-800"><FileText className="h-5 w-5" /></div>
      <div className="min-w-36 flex-1">
        <p className="truncate font-medium text-foreground">{document.fileName}</p>
        <p className="mt-1 text-xs text-muted-foreground">{document.documentType} · {formatDateSafe(document.createdAt, "MMM d, yyyy")}</p>
      </div>
      {canUpdate ? (
        <Select value={document.status} onValueChange={(value) => onStatusChange(document, value as DocumentAsset["status"])}>
          <SelectTrigger aria-label={`Update ${document.fileName} verification`} className="h-9 w-32 rounded-full"><SelectValue /></SelectTrigger>
          <SelectContent>{(["Uploaded", "Verified", "Rejected"] as const).map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
        </Select>
      ) : <Badge className={`rounded-full ${statusTone}`}>{document.status}</Badge>}
      {document.fileUrl && <Button asChild size="sm" variant="outline" className="rounded-full"><a href={document.fileUrl} target="_blank" rel="noreferrer">Open<ExternalLink className="ml-2 h-3.5 w-3.5" /></a></Button>}
    </div>
  );
}

function LoadingRows() {
  return <div className="space-y-2" aria-label="Loading documents"><div className="h-16 animate-pulse rounded-2xl bg-muted" /><div className="h-16 animate-pulse rounded-2xl bg-muted" /></div>;
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl bg-muted/50 px-5 py-8 text-center text-sm text-muted-foreground">{children}</div>;
}
