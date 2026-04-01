"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useActivities } from "@/hooks/useActivities";
import { format } from "date-fns";
import { StickyNote, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function StudentNotes({ studentId }: { studentId: string }) {
  const { activities, logActivity } = useActivities(studentId);
  const notes = activities.filter(a => a.type === 'note');
  const [newNote, setNewNote] = useState("");

  const handleSaveNote = async () => {
    if (!newNote.trim()) return;
    await logActivity({
      studentId,
      type: 'note',
      title: 'Dossier Observation',
      description: newNote.trim()
    });
    setNewNote("");
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200 bg-slate-50/50">
        <CardContent className="p-4 space-y-4">
          <Textarea 
            placeholder="Document an internal observation for this dossier..." 
            className="min-h-[100px] bg-white border-slate-200"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={handleSaveNote} disabled={!newNote.trim()} className="gap-2 font-black uppercase text-[10px] tracking-widest">
              <Plus className="w-4 h-4" />
              Save Observation
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notes.length === 0 ? (
          <div className="md:col-span-2 py-12 text-center text-muted-foreground bg-white border-2 border-dashed rounded-xl">
            <StickyNote className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p className="text-sm font-bold opacity-60 uppercase tracking-widest">No internal notes identified.</p>
          </div>
        ) : (
          notes.map(note => (
            <Card key={note.id} className="border-primary/10 bg-primary/5 group hover:shadow-md transition-all">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <Badge variant="outline" className="text-[9px] uppercase border-primary/20 text-primary bg-white">Internal Note</Badge>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{format(note.createdAt, 'MMM d, yyyy')}</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed italic">
                  "{note.description}"
                </p>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mt-3">Personnel: {note.createdBy}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
