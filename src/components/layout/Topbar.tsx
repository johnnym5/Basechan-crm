"use client";

import { useState, useEffect, useRef } from 'react';
import { Search, Bell, Plus, Settings2, HelpCircle, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { AddStudentDialog } from '@/components/students/AddStudentDialog';
import { useToast } from '@/hooks/use-toast';

export function Topbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const { students } = useStudents();
  const { isStudent } = useAuth();
  const { toast } = useToast();
  const searchRef = useRef<HTMLDivElement>(null);

  const filteredStudents = searchQuery.length > 1 
    ? students.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleHelpClick = () => {
    toast({
      title: "Assistance Protocol Initiated",
      description: "BSIHub terminal documentation is loading. Please check your assigned counselor for mission-specific help.",
    });
  };

  const handleNotificationsClick = () => {
    toast({
      title: "Mission Updates",
      description: "No new high-priority transmissions detected in your operational sector.",
    });
  };

  return (
    <header className="h-20 border-b bg-white/80 backdrop-blur-md flex items-center justify-between px-10 sticky top-0 z-30 transition-bsi">
      {!isStudent ? (
        <div className="relative w-[450px] group" ref={searchRef}>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="Global Command: Search students by name or email..." 
            className="pl-12 h-11 bg-slate-50 border-none focus-visible:ring-primary/20 rounded-2xl text-sm font-medium transition-bsi"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
          />
          
          {showResults && filteredStudents.length > 0 && (
            <div className="absolute top-full left-0 w-full mt-2 bg-white border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
              <div className="p-2 border-b bg-slate-50/50">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3">Registry Matches</span>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {filteredStudents.map((student) => (
                  <Link 
                    key={student.id} 
                    href={`/dashboard/students/${student.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors border-b last:border-0"
                    onClick={() => setShowResults(false)}
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{student.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate font-medium uppercase">{student.program}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px] uppercase font-black border-slate-200">
                      {student.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px] font-black uppercase tracking-[0.2em] border-primary/20 text-primary px-4 py-1.5 rounded-full bg-primary/5">
            Personal Authorized Session
          </Badge>
        </div>
      )}
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1 pr-4 border-r">
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-slate-400 hover:text-primary transition-bsi rounded-xl"
            onClick={handleHelpClick}
          >
            <HelpCircle className="w-5 h-5" />
          </Button>
          {!isStudent && (
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary transition-bsi rounded-xl" asChild>
              <Link href="/dashboard/settings">
                <Settings2 className="w-5 h-5" />
              </Link>
            </Button>
          )}
          <div className="relative">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-slate-400 hover:text-primary transition-bsi rounded-xl"
              onClick={handleNotificationsClick}
            >
              <Bell className="w-5 h-5" />
            </Button>
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </div>
        </div>
        
        {!isStudent && (
          <Button 
            onClick={() => setIsAddDialogOpen(true)}
            className="rounded-xl flex items-center gap-2.5 px-6 h-11 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-bsi group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
            Quick Add
          </Button>
        )}
      </div>

      <AddStudentDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />
    </header>
  );
}
