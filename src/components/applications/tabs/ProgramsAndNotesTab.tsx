"use client";

import { useState } from "react";
import { GraduationCap, NotebookPen, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { formatDateSafe } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface ProgramsAndNotesTabProps {
  record: ApplicationDashboardRecord;
}

export function ProgramsAndNotesTab({ record }: ProgramsAndNotesTabProps) {
  const [note, setNote] = useState("");
  const { toast } = useToast();

  const handleAddNote = () => {
    if (!note.trim()) return;
    
    toast({
      title: "Note Added",
      description: "Your note has been successfully attached to the application.",
    });
    setNote("");
  };

  const programs = [
    {
      university: record.institution,
      course: record.program,
      intake: record.intake,
      preference: 1,
    },
    {
      university: "Sample Secondary University",
      course: "MSc Secondary Tech",
      intake: "Fall 2024",
      preference: 2,
    }
  ];

  return (
    <div className="space-y-6">
      {/* Programs Section */}
      <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EADDFF] text-[#4F378B]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Academic Programs</h3>
            <p className="text-sm text-slate-500">Selected universities and courses</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {programs.map((prog, idx) => (
            <div key={idx} className="relative rounded-[24px] bg-[#F7F2FA] p-5 ring-1 ring-[#E7E0EC]">
              <Badge className="absolute right-4 top-4 rounded-full bg-[#EADDFF] text-[#4F378B] hover:bg-[#EADDFF]">
                Preference: {prog.preference}
              </Badge>
              <p className="mr-24 font-semibold text-slate-950">{prog.university}</p>
              <p className="mt-2 text-sm text-slate-600">{prog.course}</p>
              <div className="mt-4 inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-[#E7E0EC]">
                Intake: {prog.intake}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Notes Section */}
      <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EADDFF] text-[#4F378B]">
            <NotebookPen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Agent Notes</h3>
            <p className="text-sm text-slate-500">Internal discussion and updates</p>
          </div>
        </div>

        <div className="mb-6 rounded-[24px] bg-[#F7F2FA] p-2 ring-1 ring-[#E7E0EC] focus-within:ring-2 focus-within:ring-[#4F378B]">
          <Textarea
            placeholder="Add a new note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="min-h-[80px] resize-none border-0 bg-transparent text-sm placeholder:text-slate-500 focus-visible:ring-0"
          />
          <div className="flex justify-end px-2 pb-2">
            <Button
              onClick={handleAddNote}
              disabled={!note.trim()}
              size="sm"
              className="rounded-full bg-[#4F378B] px-5 transition-all hover:bg-[#4F378B]/90"
            >
              <Send className="mr-2 h-3.5 w-3.5" />
              Post Note
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[24px] bg-slate-50 p-4 ring-1 ring-slate-200">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-slate-900">{record.agentName}</span>
              <span>{formatDateSafe(Date.now(), "MMM d, yyyy h:mm a")}</span>
            </div>
            <p className="text-sm text-slate-700">
              Student has provided the passport copy. Waiting on the academic transcript to complete the document pack.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
