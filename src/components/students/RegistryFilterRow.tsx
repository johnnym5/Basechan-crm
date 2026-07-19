"use client";

import { Search, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FilterOption {
  label: string;
  value: string;
}

interface RegistryFilterRowProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string[];
  onStatusToggle: (status: string) => void;
  modelFilter: string;
  onModelChange: (model: string) => void;
  stageOptions: string[];
}

export function RegistryFilterRow({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusToggle,
  modelFilter,
  onModelChange,
  stageOptions,
}: RegistryFilterRowProps) {
  
  const modelOptions: FilterOption[] = [
    { label: "All Models", value: "all" },
    { label: "Direct (B2C)", value: "B2C" },
    { label: "Partner (B2B)", value: "B2B" },
  ];

  return (
    <div className="flex flex-col gap-4 mb-6">
      {/* 1. Large Rounded Search Bar */}
      <div className="relative w-full max-w-3xl mx-auto group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
        <Input
          placeholder="Search by name, email, university, country..."
          className="pl-14 pr-6 w-full h-14 rounded-full bg-surface-variant/50 hover:bg-surface-variant focus:bg-surface border-transparent focus:border-primary/50 focus:ring-4 focus:ring-primary/10 text-base shadow-none transition-all duration-200"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* 2. Material Filter Chips */}
      <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        
        {/* Model Filter Group */}
        <div className="flex items-center gap-1.5 p-1 bg-surface-variant/30 rounded-full mr-2">
          {modelOptions.map((opt) => {
            const isActive = modelFilter === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => onModelChange(opt.value)}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "bg-transparent text-muted-foreground hover:bg-surface-variant/50 hover:text-foreground"
                )}
              >
                {isActive && <Check className="w-3.5 h-3.5" />}
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Stage Filter Group */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest ml-2 mr-1">Stages</span>
          {stageOptions.map((stage) => {
            const isActive = statusFilter.includes(stage);
            return (
              <button
                key={stage}
                onClick={() => onStatusToggle(stage)}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap border",
                  isActive 
                    ? "bg-secondary text-secondary-foreground border-secondary shadow-sm" 
                    : "bg-surface border-border text-muted-foreground hover:border-muted-foreground/30 hover:text-foreground"
                )}
              >
                {isActive && <Check className="w-3.5 h-3.5" />}
                {stage}
              </button>
            );
          })}
        </div>
        
      </div>
    </div>
  );
}
