"use client";

import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  User, 
  LogOut, 
  UserCircle,
  Zap,
  Link as LinkIcon,
  UserPlus,
  ChevronDown,
  Settings2,
  Target,
  Receipt,
  ListTodo,
  X,
  Languages
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { getInitials, cn } from '@/lib/utils';
import dynamic from 'next/dynamic';

const CreateLeadDialog = dynamic(() => import('@/components/students/CreateLeadDialog').then((mod) => mod.CreateLeadDialog), { ssr: false });
const AddInvoiceDialog = dynamic(() => import('@/components/finance/AddInvoiceDialog').then((mod) => mod.AddInvoiceDialog), { ssr: false });
const AddTaskDialog = dynamic(() => import('@/components/tasks/AddTaskDialog').then((mod) => mod.AddTaskDialog), { ssr: false });
import { ConnectExistingDialog } from '@/components/layout/ConnectExistingDialog';
import { NotificationDropdown } from './NotificationDropdown';
import { useSync } from '@/hooks/useSync';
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
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddInvoiceOpen, setIsAddInvoiceOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isConnectDialogOpen, setIsConnectDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  
  const { students } = useStudents();
  const { profile, isStudent, logout, isSuperAdmin } = useAuth();
  const { isOnline, isSyncing, queueLength, triggerSync } = useSync();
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

  return (
    <header className="h-16 md:h-20 border-b bg-background/80 backdrop-blur-md flex items-center justify-between px-3 md:px-10 sticky top-0 z-30">
      <div className="flex items-center gap-2 md:gap-4 flex-1">
        {!isStudent && (
          <>
            <div className={cn(
              "md:relative w-full max-w-[450px] group transition-all duration-300",
              isSearchActive ? "absolute inset-x-0 top-0 h-16 md:h-20 bg-background px-3 flex items-center z-50" : "hidden md:block"
            )} ref={searchRef}>
              <Search className="absolute left-7 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search database..." 
                className="pl-12 h-10 md:h-11 bg-muted/50 placeholder:text-muted-foreground text-foreground border-none rounded-xl md:rounded-2xl text-sm font-medium w-full"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowResults(true);
                }}
                onFocus={() => setShowResults(true)}
              />
              {isSearchActive && (
                <Button variant="ghost" size="icon" className="ml-2 md:hidden" onClick={() => setIsSearchActive(false)}>
                  <X className="w-5 h-5" />
                </Button>
              )}
              {showResults && filteredStudents.length > 0 && (
                <div className="absolute top-full left-0 w-full mt-2 bg-popover border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                  {filteredStudents.map((student) => (
                    <Link 
                      key={student.id} 
                      href={`/dashboard/leads-management/profile/?id=${student.id}`}
                      className="flex items-center gap-3 p-3 hover:bg-muted transition-colors border-b last:border-0"
                      onClick={() => {
                        setShowResults(false);
                        setIsSearchActive(false);
                      }}
                    >
                      <User className="w-4 h-4 text-primary" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">{student.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold">{student.status}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {!isSearchActive && (
              <Button variant="ghost" size="icon" className="md:hidden h-9 w-9 text-muted-foreground" onClick={() => setIsSearchActive(true)}>
                <Search className="w-5 h-5" />
              </Button>
            )}
          </>
        )}
      </div>
      
      <div className="flex items-center gap-1 md:gap-6 ml-2">
        {/* Sync & Connection Status Indicator */}
        <div className="flex items-center gap-1.5 px-2 py-1 md:px-3 md:py-1.5 rounded-xl border bg-muted/35 text-xs font-bold transition-all duration-200">
          <div className={cn(
            "w-2.5 h-2.5 rounded-full animate-pulse",
            !isOnline ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] animate-none" :
            isSyncing ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" :
            queueLength > 0 ? "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" :
            "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-none"
          )} />
          <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            {!isOnline ? "Offline" :
             isSyncing ? "Syncing" :
             queueLength > 0 ? `${queueLength} Queue` :
             "Synced"}
          </span>
          {isOnline && queueLength > 0 && (
            <button 
              onClick={triggerSync} 
              disabled={isSyncing}
              className="text-[9px] uppercase tracking-widest text-primary hover:underline ml-1 font-black transition-opacity disabled:opacity-50"
            >
              Sync
            </button>
          )}
        </div>

        <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-muted/50 rounded-full h-9 w-9 md:h-11 md:w-11">
          <Languages className="w-5 h-5" />
        </Button>

        <NotificationDropdown />
        
        <div className="flex items-center gap-1 md:gap-4">
          {!isStudent && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="rounded-lg md:rounded-xl flex items-center gap-1 md:gap-2.5 px-2 md:px-6 h-9 md:h-11 font-black uppercase text-[9px] md:text-[10px] tracking-widest shadow-lg shadow-primary/20 bg-primary">
                  <Zap className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl">
                <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Inflow</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setIsAddStudentOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <UserPlus className="w-4 h-4 text-primary" /> New Student
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsAddStudentOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <Target className="w-4 h-4 text-amber-500" /> Capture Lead
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Admin</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setIsAddInvoiceOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <Receipt className="w-4 h-4 text-blue-600" /> Generate Voucher
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsAddTaskOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <ListTodo className="w-4 h-4 text-purple-600" /> Assign Task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 md:h-11 md:w-11 rounded-lg md:rounded-xl p-0 overflow-hidden border border-border shadow-sm">
                <div className="w-full h-full bg-primary flex items-center justify-center text-white font-black text-[10px] md:text-xs">
                  {getInitials(profile?.fullName || 'User')}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mt-2" align="end">
              <DropdownMenuLabel>
                <p className="text-sm font-black uppercase truncate">{profile?.fullName}</p>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">{profile?.role}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link href="/dashboard/profile" className="flex items-center gap-2"><UserCircle className="w-4 h-4" /> Profile</Link></DropdownMenuItem>
              {isSuperAdmin && <DropdownMenuItem asChild><Link href="/dashboard/settings" className="flex items-center gap-2"><Settings2 className="w-4 h-4" /> Settings</Link></DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive flex items-center gap-2"><LogOut className="w-4 h-4" /> Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <CreateLeadDialog open={isAddStudentOpen} onOpenChange={setIsAddStudentOpen} />
      <AddInvoiceDialog open={isAddInvoiceOpen} onOpenChange={setIsAddInvoiceOpen} />
      <AddTaskDialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen} />
      <ConnectExistingDialog open={isConnectDialogOpen} onOpenChange={setIsConnectDialogOpen} />
    </header>
  );
}

