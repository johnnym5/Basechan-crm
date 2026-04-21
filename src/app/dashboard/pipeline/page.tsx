
"use client";

import { useStudents } from "@/hooks/useStudents";
import { admissionService } from "@/services/firebase/admissionService";
import { PipelineBoard } from "@/components/pipeline/PipelineBoard";
import { Button } from "@/components/ui/button";
import { Plus, Filter, Search, RefreshCw, Kanban } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StudentStatus } from "@/lib/types";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

/**
 * Antigravity Admissions Pipeline
 * Unified command for the recruitment funnel.
 */
export default function PipelinePage() {
  const { students, loading } = useStudents();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleStatusChange = async (studentId: string, newStatus: string, newSortOrder?: number) => {
    try {
      await admissionService.updatePipelineStage(studentId, newStatus as StudentStatus, newSortOrder);
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({ title: "Pipeline Synchronized", description: `Candidate transitioned to: ${newStatus}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Transition Error", description: "Could not commit pipeline change." });
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Kanban className="w-8 h-8 text-primary" />
            Admissions Pipeline
          </h1>
          <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-1">Recruitment funnel management and clinical transitions.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="hidden sm:flex gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-6 border-border bg-input">
            <Filter className="w-4 h-4" />
            Filters
          </Button>
          <Button className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-6 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" />
            Initialize Deal
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search recruitment flow..." className="pl-10 h-11 bg-input border-none rounded-xl text-sm font-bold" />
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-primary opacity-20" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Synchronizing Funnel...</p>
        </div>
      ) : (
        <PipelineBoard 
          students={students.filter(s => s.status !== 'Withdrawn' && s.status !== 'Enrolled')} 
          onStatusChange={handleStatusChange as any} 
        />
      )}
    </div>
  );
}
