"use client";

import { useState } from "react";
import { TabDataTable } from "../table/TabDataTable";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActivities } from "@/hooks/useActivities";
import { Activity } from "@/lib/types";

interface NotesTabContentProps {
  studentId: string;
}

export function NotesTabContent({ studentId }: NotesTabContentProps) {
  const { activities, logActivity, loading } = useActivities(studentId);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const notes = activities.filter((act) => act.type === "note");

  const handleSaveNote = async () => {
    if (!title || !content) return;
    try {
      await logActivity({
        type: "note",
        title: title,
        description: content,
        studentId: studentId,
      });
      setTitle("");
      setContent("");
      setShowForm(false);
    } catch (e) {
      console.error(e);
    }
  };

  const columns: ColumnDef<Activity>[] = [
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => <span className="font-semibold">{row.original.title}</span>,
    },
    {
      accessorKey: "description",
      header: "Snippet",
      cell: ({ row }) => (
        <span className="truncate max-w-[300px] block text-slate-500">
          {row.original.description}
        </span>
      ),
    },
    {
      accessorKey: "createdBy",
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

      {showForm && (
        <div className="mb-8 p-6 bg-card rounded-3xl animate-in fade-in slide-in-from-top-4 duration-300 border-none">
          <h3 className="text-lg font-medium mb-4">New Clinical Note</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 ml-2">Title</label>
              <Input
                placeholder="e.g. Follow-up consultation"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-full bg-background border-none h-12 px-6 shadow-sm focus-visible:ring-1 focus-visible:ring-primary/30"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 ml-2">Content</label>
              <Input
                placeholder="Details of the discussion..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="rounded-full bg-background border-none h-12 px-6 shadow-sm focus-visible:ring-1 focus-visible:ring-primary/30"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="ghost"
                className="rounded-full px-6"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveNote} className="rounded-full px-8 shadow-none">
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-3xl overflow-hidden bg-card">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading notes...</div>
        ) : (
          <TabDataTable
            columns={columns}
            data={notes}
            getRowId={(row) => row.id}
          />
        )}
      </div>

      <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8">
        <Button
          size="icon"
          onClick={() => setShowForm(true)}
          className="h-16 w-16 rounded-2xl shadow-lg hover:shadow-xl transition-shadow bg-primary text-primary-foreground"
        >
          <PenLine className="h-8 w-8" />
        </Button>
      </div>
    </div>
  );
}
