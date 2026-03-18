
"use client";

import { useState, useEffect, useRef } from 'react';
import { Search, Bell, Plus, Settings2, HelpCircle, User, LogOut, ShieldCheck, UserCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { getInitials } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { AddStudentDialog } from '@/components/students/AddStudentDialog';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Topbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const { students } = useStudents();
  const { isStudent, profile, isSuperAdmin } = useAuth();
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

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <header className="h-20 border-b bg-white/80 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-10 sticky top-0 z-30 transition-bsi">
      {!isStudent ? (
        <div className="relative w-[450px] group" ref={searchRef}>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="Global Command: Search students by name or email..." 
            className="pl-12 h-11 bg-slate-50 dark:bg-slate-900 border-none focus-visible:ring-primary/20 rounded-2xl text-sm font-medium transition-bsi"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
          />
          
          {showResults && filteredStudents.length > 0 && (
            <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-slate-950 border dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
              <div className="p-2 border-b dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3">Registry Matches</span>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {filteredStudents.map((student) => (
                  <Link 
                    key={student.id} 
                    href={`/dashboard/students/profile/?id=${student.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors border-b dark:border-slate-800 last:border-0"
                    onClick={() => setShowResults(false)}
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{student.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate font-medium uppercase">{student.program}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px] uppercase font-black border-slate-200 dark:border-slate-800">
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
        <div className="flex items-center gap-1 pr-4 border-r dark:border-slate-800">
          <button 
            className="p-2 text-slate-400 hover:text-primary transition-bsi rounded-xl"
            onClick={handleHelpClick}
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          {!isStudent && (
            <Link href="/dashboard/settings" className="p-2 text-slate-400 hover:text-primary transition-bsi rounded-xl">
              <Settings2 className="w-5 h-5" />
            </Link>
          )}
          <div className="relative">
            <button 
              className="p-2 text-slate-400 hover:text-primary transition-bsi rounded-xl"
              onClick={handleNotificationsClick}
            >
              <Bell className="w-5 h-5" />
            </button>
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-950" />
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {!isStudent && (
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="rounded-xl flex items-center gap-2.5 px-6 h-11 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-bsi group"
            >
              <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
              Quick Add
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-11 w-11 rounded-xl p-0 overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm hover:border-primary/30 transition-bsi">
                <div className="w-full h-full bg-primary flex items-center justify-center text-white font-black text-xs">
                  {getInitials(profile?.name || 'User')}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mt-2" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-black uppercase leading-none">{profile?.name || 'Authorized User'}</p>
                  <p className="text-xs leading-none text-muted-foreground uppercase font-bold tracking-tighter">
                    {profile?.role} • {profile?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profile" className="w-full cursor-pointer flex items-center gap-2">
                  <UserCircle className="w-4 h-4" />
                  My Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings" className="w-full cursor-pointer flex items-center gap-2">
                  <Settings2 className="w-4 h-4" />
                  Terminal Settings
                </Link>
              </DropdownMenuItem>
              {isSuperAdmin && (
                <DropdownMenuItem className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Security Console
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                Terminate Session
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AddStudentDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />
    </header>
  );
}
