import { useState } from "react";
import { TabDataTable } from "../table/TabDataTable";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Note {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: number;
}

const mockNotes: Note[] = [
  {
    id: "1",
    title: "Initial Consultation",
    content: "Student is highly interested in Computer Science programs in the UK.",
    author: "Sarah Jenkins",
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "2",
    title: "Missing Documents",
    content: "Needs to upload valid IELTS score and latest transcript.",
    author: "Mike Ross",
    createdAt: Date.now() - 86400000 * 5,
  },
];

export function NotesTabContent() {
  const [notes, setNotes] = useState<Note[]>(mockNotes);

  const columns: ColumnDef<Note>[] = [
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => <span className="font-semibold">{row.original.title}</span>,
    },
    {
      accessorKey: "content",
      header: "Snippet",
      cell: ({ row }) => (
        <span className="truncate max-w-[300px] block text-slate-500">
          {row.original.content}
        </span>
      ),
    },
    {
      accessorKey: "author",
      header: "Author",
    },
    {
      accessorKey: "createdAt",
      header: "Date Added",
      cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy"),
    },
    {
      id: "actions",
      cell: () => (
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="p-1 relative min-h-[500px]">
      <div className="flex justify-between items-center mb-6 px-2">
        <h2 className="text-xl font-medium tracking-tight">Clinical Notes</h2>
      </div>
      <div className="rounded-3xl overflow-hidden bg-card">
        <TabDataTable 
          columns={columns} 
          data={notes} 
          getRowId={(row) => row.id} 
        />
      </div>

      <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8">
        <Button 
          size="icon" 
          className="h-16 w-16 rounded-2xl shadow-lg hover:shadow-xl transition-shadow bg-primary text-primary-foreground"
        >
          <MoreHorizontal className="h-8 w-8" />
        </Button>
      </div>
    </div>
  );
}
