"use client";

import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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
    <header className="h-20 border-b bg-white/50 backdrop-blur-sm sticky top-0 z-30 flex items-center justify-between px-8 ml-64">
      <div className="flex items-center gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">
          {getTitle()}
        </h2>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative w-64 hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Quick search..." 
            className="pl-10 bg-slate-100 border-none focus-visible:ring-primary/20"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative text-slate-500 flex items-center gap-2 w-auto px-2">
            <Bell className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase text-red-500">what is this for and why is it not wrking?</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </Button>
        </div>
      </div>
    </header>
  );
}
