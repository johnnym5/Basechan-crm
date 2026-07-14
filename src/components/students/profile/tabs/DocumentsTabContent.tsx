"use client";

import { useEffect, useMemo, useState } from "react";
import { Student } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataStateWrapper } from "@/components/ui/data-state-wrapper";
import { FolderOpen } from "lucide-react";
import { TabDataTable } from "../table/TabDataTable";
import {
  DocumentVerificationStatus,
  documentsColumns,
  StudentDocumentRow,
} from "./documentsColumns";

interface DocumentsTabContentProps {
  student: Student;
}

const createDocumentRows = (student: Student): StudentDocumentRow[] => [
  {
    id: `${student.id}-document-1`,
    fileName: `${student.name.replace(/\s+/g, "-").toLowerCase()}-passport.pdf`,
    uploadDate: student.updatedAt,
    documentType: "Passport",
    verificationStatus: "Verified",
  },
  {
    id: `${student.id}-document-2`,
    fileName: "academic-transcript.pdf",
    uploadDate: Math.max(student.updatedAt - 1000 * 60 * 60 * 24 * 2, student.createdAt),
    documentType: "Transcript",
    verificationStatus: "Pending",
  },
  {
    id: `${student.id}-document-3`,
    fileName: "proof-of-funds.pdf",
    uploadDate: student.createdAt,
    documentType: "POF",
    verificationStatus: student.pofStatus === "Rejected" ? "Rejected" : "Pending",
  },
];

export function DocumentsTabContent({ student }: DocumentsTabContentProps) {
  const initialDocuments = useMemo(() => createDocumentRows(student), [student]);
  const [documents, setDocuments] = useState<StudentDocumentRow[]>([]);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [isBatchEditDialogOpen, setIsBatchEditDialogOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<DocumentVerificationStatus>("Pending");
  
  // Data state variables
  const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
  const [isSimulatedEmpty, setIsSimulatedEmpty] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");

    // Simulate network delay
    const timer = setTimeout(() => {
      if (!isMounted) return;
      
      // Simulate random error 10% of the time, or empty 10% of the time
      const rand = Math.random();
      if (rand < 0.1) {
        setStatus("error");
      } else if (rand < 0.2) {
        setDocuments([]);
        setIsSimulatedEmpty(true);
        setStatus("success");
      } else {
        setDocuments(initialDocuments);
        setIsSimulatedEmpty(initialDocuments.length === 0);
        setStatus("success");
      }
    }, 1500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [initialDocuments]);

  const handleBatchEdit = (selectedRowIds: string[]) => {
    setSelectedDocumentIds(selectedRowIds);
    setIsBatchEditDialogOpen(true);
  };

  const applyBatchEdit = () => {
    setDocuments((current) =>
      current.map((document) =>
        selectedDocumentIds.includes(document.id)
          ? { ...document, verificationStatus: nextStatus }
          : document
      )
    );
    setIsBatchEditDialogOpen(false);
  };

  return (
    <>
      <DataStateWrapper
        status={status}
        isEmpty={isSimulatedEmpty}
        errorDetails={{
          what: "Failed to load documents",
          why: "The secure file vault is currently unresponsive or your session token expired.",
          actionLabel: "Try Again",
          onAction: () => setStatus("loading"), // Real app: re-fetch data
        }}
        emptyProps={{
          icon: <FolderOpen className="w-12 h-12" />,
          title: "No documents uploaded",
          description: "Click below to upload the first verification document.",
          actionLabel: "Upload Document",
          onAction: () => console.log("Upload clicked"),
        }}
      >
        <TabDataTable
          title="Documents"
          data={documents}
          columns={documentsColumns}
          getRowId={(row) => row.id}
          emptyMessage="No documents have been uploaded for this student."
          onBatchEdit={handleBatchEdit}
        />
      </DataStateWrapper>

      <Dialog open={isBatchEditDialogOpen} onOpenChange={setIsBatchEditDialogOpen}>
        <DialogContent className="rounded-[8px] border-slate-200 bg-white text-slate-900 sm:max-w-[460px] [&>button]:bg-slate-100 [&>button]:text-slate-500 [&>button:hover]:bg-slate-200">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Batch Edit Documents</DialogTitle>
            <DialogDescription className="text-slate-500">
              Apply one verification status to {selectedDocumentIds.length} selected documents.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label className="text-xs text-slate-600">Verification status</Label>
            <Select
              value={nextStatus}
              onValueChange={(value) => setNextStatus(value as DocumentVerificationStatus)}
            >
              <SelectTrigger className="h-10 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Verified">Verified</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-[8px]"
              onClick={() => setIsBatchEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="rounded-[8px] bg-blue-600 text-white hover:bg-blue-700"
              onClick={applyBatchEdit}
            >
              Apply Change
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
