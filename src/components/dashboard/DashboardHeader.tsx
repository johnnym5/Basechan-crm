
"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NotificationDropdown } from "../layout/NotificationDropdown";

interface DashboardHeaderProps {
  activeTab: string;
}

export function DashboardHeader({ activeTab }: DashboardHeaderProps) {
  const getTitle = () => {
    switch(activeTab) {
      case 'overview': return 'Business Overview';
      case 'students': return 'Student CRM';
      case 'pof': return 'Proof of Funds Tracker';
      case 'reports': return 'Institutional Intelligence';
      case 'counselors': return 'Counselor Oversight';
      case 'admin': return 'Personnel Command';
      default: return 'Dashboard';
    }
  };

  return (
    <header className="h-20 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-30 flex items-center justify-between px-8 ml-64">
      <div className="flex items-center gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          {getTitle()}
        </h2>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative w-64 hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Quick search..." 
            className="pl-10 bg-muted/50 border-none focus-visible:ring-primary/20 placeholder:text-muted-foreground text-foreground"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <NotificationDropdown />
        </div>
      </div>
    </header>
  );
}
