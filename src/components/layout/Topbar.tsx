"use client";

import { Search, Bell, Plus, Settings2, HelpCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function Topbar() {
  return (
    <header className="h-20 border-b bg-white/80 backdrop-blur-md flex items-center justify-between px-10 sticky top-0 z-30 transition-bsi">
      <div className="relative w-[450px] group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-primary" />
        <Input 
          placeholder="Global Command: Search students, tasks or dossiers..." 
          className="pl-12 h-11 bg-slate-50 border-none focus-visible:ring-primary/20 rounded-2xl text-sm font-medium transition-bsi"
        />
      </div>
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1 pr-4 border-r">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary transition-bsi rounded-xl">
            <HelpCircle className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary transition-bsi rounded-xl">
            <Settings2 className="w-5 h-5" />
          </Button>
          <div className="relative">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary transition-bsi rounded-xl">
              <Bell className="w-5 h-5" />
            </Button>
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </div>
        </div>
        
        <Button className="rounded-xl flex items-center gap-2.5 px-6 h-11 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-bsi group">
          <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
          Quick Add
        </Button>
      </div>
    </header>
  );
}
