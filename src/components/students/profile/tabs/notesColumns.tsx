"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateSafe } from "@/lib/utils";

export interface StudentNoteRow {
  id: string;
  date: number;
  author: string;
  snippet: string;
  pinned: boolean;
}

export const notesColumns: ColumnDef<StudentNoteRow>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => (
      <span className="whitespace-nowrap font-medium text-slate-700">
        {formatDateSafe(row.original.date, "MMM d, yyyy")}
      </span>
    ),
  },
  {
    accessorKey: "author",
    header: "Author",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-slate-600">
        {row.original.author}
      </span>
    ),
  },
  {
    accessorKey: "snippet",
    header: "Note Snippet",
    cell: ({ row }) => (
      <p className="max-w-[440px] truncate text-slate-700" title={row.original.snippet}>
        {row.original.snippet}
      </p>
    ),
  },
  {
    accessorKey: "pinned",
    header: "Pinned Status",
    cell: ({ row }) =>
      row.original.pinned ? (
        <Badge className="gap-1 bg-amber-50 text-[10px] font-bold uppercase tracking-wider text-amber-700 hover:bg-amber-50">
          <Pin className="h-3 w-3" />
          Pinned
        </Badge>
      ) : (
        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Standard
        </Badge>
      ),
  },
];
