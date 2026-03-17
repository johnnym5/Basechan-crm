"use client";

import { useStudents } from "@/hooks/useStudents";
import { PipelineBoard } from "@/components/pipeline/PipelineBoard";
import { Button } from "@/components/ui/button";
import { Plus, Filter, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StudentStatus } from "@/lib/types";

export default function PipelinePage() {
  const { students, loading, updateStudent } = useStudents();

  const handleStatusChange = async (studentId: string, newStatus: StudentStatus, newSortOrder?: number) => {
    await updateStudent(studentId, { 
      status: newStatus, 
      ...(newSortOrder !== undefined && { sortOrder: newSortOrder }) 
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-6">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admissions Pipeline</h1>
          <p className="text-muted-foreground">Manage student transitions through the funnel.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </Button>
          <Button size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            New Deal
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search funnel..." className="pl-10 h-9" />
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-medium text-muted-foreground">Syncing pipeline data...</p>
          </div>
        </div>
      ) : (
        <PipelineBoard 
          students={students} 
          onStatusChange={handleStatusChange} 
        />
      )}
    </div>
  );
}
