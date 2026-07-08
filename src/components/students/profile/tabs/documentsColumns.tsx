"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { formatDateSafe } from "@/lib/utils";
import { cn } from "@/lib/utils";

export type DocumentVerificationStatus = "Verified" | "Pending" | "Rejected";

export interface StudentDocumentRow {
  id: string;
  fileName: string;
  uploadDate: number;
  documentType: string;
  verificationStatus: DocumentVerificationStatus;
}

const statusClassName: Record<DocumentVerificationStatus, string> = {
  Verified: "bg-emerald-50 text-emerald-700 hover:bg-emerald-50",
  Pending: "bg-blue-50 text-blue-700 hover:bg-blue-50",
  Rejected: "bg-red-50 text-red-700 hover:bg-red-50",
};

export const documentsColumns: ColumnDef<StudentDocumentRow>[] = [
  {
    accessorKey: "fileName",
    header: "File Name",
    cell: ({ row }) => (
      <span className="block max-w-[320px] truncate font-medium text-slate-800" title={row.original.fileName}>
        {row.original.fileName}
      </span>
    ),
  },
  {
    accessorKey: "uploadDate",
    header: "Upload Date",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-slate-600">
        {formatDateSafe(row.original.uploadDate, "MMM d, yyyy")}
      </span>
    ),
  },
  {
    accessorKey: "documentType",
    header: "Document Type",
    cell: ({ row }) => (
      <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
        {row.original.documentType}
      </Badge>
    ),
  },
  {
    accessorKey: "verificationStatus",
    header: "Verification Status",
    cell: ({ row }) => (
      <Badge
        className={cn(
          "text-[10px] font-bold uppercase tracking-wider",
          statusClassName[row.original.verificationStatus]
        )}
      >
        {row.original.verificationStatus}
      </Badge>
    ),
  },
];
