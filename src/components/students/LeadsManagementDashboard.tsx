"use client";

import { useState, useMemo } from "react";
import { useStudents } from "@/hooks/useStudents";
import { useUIStore } from "@/store/useUIStore";
import { useSettings } from "@/hooks/useSettings";
import { Users, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { RegistryFilterRow } from "./RegistryFilterRow";
import { MaterialLeadRowItem } from "./MaterialLeadRowItem";
import { Student } from "@/lib/types";

const LEAD_STATUSES = ["Lead", "Contacted"];
const ADMISSION_STATUSES = ["Applied", "Reviewing", "Accepted", "Enrolled", "Withdrawn"];

type ViewMode = "all" | "leads" | "admissions";

export function LeadsManagementDashboard() {
  const { students, loading } = useStudents();
  const { openStudentProfile, openModal } = useUIStore();
  const { pipelineStages } = useSettings();

  // Navigation & Filtering State
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [modelFilter, setModelFilter] = useState("all");

  // Filter Logic
  const baseList = useMemo(() => {
    if (viewMode === "leads") return students.filter(s => LEAD_STATUSES.includes(s.status));
    if (viewMode === "admissions") return students.filter(s => ADMISSION_STATUSES.includes(s.status));
    return students;
  }, [students, viewMode]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return baseList.filter((s) => {
      const matchesSearch =
        (s.name || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.university || "").toLowerCase().includes(q) ||
        (s.country || "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter.length === 0 || statusFilter.includes(s.status);
      const matchesModel =
        modelFilter === "all" || s.businessModel === modelFilter;
      return matchesSearch && matchesStatus && matchesModel;
    });
  }, [baseList, searchQuery, statusFilter, modelFilter]);

  // Tab Data
  const viewTabs: { key: ViewMode; label: string; count: number }[] = [
    { key: "all", label: "All contacts", count: students.length },
    { key: "leads", label: "Inflow leads", count: students.filter(s => LEAD_STATUSES.includes(s.status)).length },
    { key: "admissions", label: "Admissions", count: students.filter(s => ADMISSION_STATUSES.includes(s.status)).length },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
      
      {/* 1. Header & Actions */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-2xl text-primary">
              <Users className="w-6 h-6" />
            </div>
            Student Registry
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage student records, prospective learners, and admissions progression.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => openModal("create-lead")} 
            className="rounded-full shadow-md gap-2 pl-4 pr-5 h-11"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold">Add contact</span>
          </Button>
        </div>
      </header>

      {/* 2. Unified Sub-Navigation (Google Style Tabs) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-border/50">
        {viewTabs.map(tab => {
          const isActive = viewMode === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => { 
                setViewMode(tab.key); 
                setStatusFilter([]); 
              }}
              className="relative py-2 px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-lg"
            >
              <div className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:bg-surface-variant hover:text-foreground"
              )}>
                {tab.label}
                <Badge 
                  variant="secondary" 
                  className={cn(
                    "h-5 px-2 rounded-full text-[10px] font-bold border-none",
                    isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                  )}
                >
                  {tab.count}
                </Badge>
              </div>
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full mx-4" />
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Search & Filter Bar */}
      <RegistryFilterRow 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusToggle={(stage) => {
          setStatusFilter(prev => 
            prev.includes(stage) ? prev.filter(s => s !== stage) : [...prev, stage]
          );
        }}
        modelFilter={modelFilter}
        onModelChange={setModelFilter}
        stageOptions={pipelineStages}
      />

      {/* 4. Leads Registry List */}
      <div className="flex flex-col flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">Loading registry...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-surface rounded-3xl border border-dashed border-border/60">
            <div className="p-4 bg-muted rounded-full mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">No contacts found</h3>
            <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search query.</p>
            <Button 
              variant="outline" 
              className="mt-6 rounded-full"
              onClick={() => { setSearchQuery(""); setStatusFilter([]); setModelFilter("all"); }}
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredStudents.map((student) => (
              <MaterialLeadRowItem
                key={student.id}
                student={student}
                onClick={() => openStudentProfile(student.id)}
              />
            ))}
            
            <div className="mt-8 text-center text-sm font-medium text-muted-foreground">
              Showing {filteredStudents.length} contacts
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
