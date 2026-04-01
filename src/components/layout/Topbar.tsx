
"use client";

import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Plus, 
  Settings2, 
  HelpCircle, 
  User, 
  LogOut, 
  ShieldCheck, 
  UserCircle,
  Menu,
  GraduationCap
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { getInitials, cn } from '@/lib/utils';
import { AddStudentDialog } from '@/components/students/AddStudentDialog';
import { useToast } from '@/hooks/use-toast';
import { NotificationDropdown } from './NotificationDropdown';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_ITEMS } from './Sidebar';

export function Topbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { students } = useStudents();
  const { 
    isStudent, 
    isAgent, 
    isAdmin, 
    isSuperAdmin,
    isFinance, 
    isOperations, 
    isCounselor, 
    profile, 
    logout 
  } = useAuth();
  const { toast } = useToast();
  const pathname = usePathname();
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
      description: "BSIHub terminal documentation is loading.",
    });
  };

  const visibleNavItems = NAV_ITEMS.filter(item => {
    if (item.auth === 'student') return isStudent;
    if (item.auth === 'agent') return isAgent;
    if (item.auth === 'finance') return isFinance || isAdmin;
    if (item.auth === 'admin') return isAdmin;
    if (item.auth === 'ops') return isOperations || isAdmin || isCounselor;
    if (item.auth === 'staff') return isAgent || isCounselor || isAdmin || isOperations;
    return true;
  });

  return (
    <header className="h-20 border-b bg-white/80 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-4 md:px-10 sticky top-0 z-30 transition-bsi">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger */}
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 sidebar-dark border-r-slate-800 w-72">
            <div className="flex flex-col h-full">
              <SheetHeader className="p-8 border-b border-slate-800">
                <SheetTitle className="flex items-center gap-3 text-white text-left">
                  <div className="bg-primary p-2 rounded-xl">
                    <GraduationCap className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xl font-black tracking-tighter">BSIHub</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {visibleNavItems.map((item) => {
                  const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                  const Icon = item.icon;
                  const displayName = isStudent && item.studentName ? item.studentName : (isAgent && item.agentName ? item.agentName : item.name);
                  
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-4 px-4 py-3.5 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all",
                        isActive ? "bg-primary text-white" : "text-slate-400 hover:text-white"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      {displayName}
                    </Link>
                  );
                })}
              </nav>
              <div className="p-6 border-t border-slate-800 bg-black/20">
                <Button variant="ghost" onClick={logout} className="w-full justify-start gap-4 text-slate-400 hover:text-destructive hover:bg-destructive/10 font-black text-[9px] uppercase tracking-widest h-12">
                  <LogOut className="w-5 h-5" />
                  Terminate Session
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {!isStudent && (
          <div className="relative w-full max-w-[450px] group hidden md:block" ref={searchRef}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-primary" />
            <Input 
              placeholder="Global Search..." 
              className="pl-12 h-11 bg-slate-50 dark:bg-slate-900 border-none focus-visible:ring-primary/20 rounded-2xl text-sm font-medium"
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
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3">Matches</span>
                </div>
                {filteredStudents.map((student) => (
                  <Link 
                    key={student.id} 
                    href={`/dashboard/students/profile/?id=${student.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors border-b dark:border-slate-800 last:border-0"
                    onClick={() => setShowResults(false)}
                  >
                    <User className="w-4 h-4 text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{student.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate uppercase font-bold">{student.status}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2 md:gap-6">
        <div className="flex items-center gap-1 pr-2 md:pr-4 md:border-r dark:border-slate-800">
          <button className="p-2 text-slate-400 hover:text-primary hidden md:block" onClick={handleHelpClick}>
            <HelpCircle className="w-5 h-5" />
          </button>
          <NotificationDropdown />
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
          {!isStudent && (
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="rounded-xl flex items-center gap-2.5 px-3 md:px-6 h-10 md:h-11 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 transition-bsi"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Add</span>
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 md:h-11 md:w-11 rounded-xl p-0 overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm transition-bsi">
                <div className="w-full h-full bg-primary flex items-center justify-center text-white font-black text-xs">
                  {getInitials(profile?.fullName || 'User')}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mt-2" align="end" forceMount>
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-black uppercase truncate">{profile?.fullName}</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">{profile?.role}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profile" className="flex items-center gap-2">
                  <UserCircle className="w-4 h-4" /> My Profile
                </Link>
              </DropdownMenuItem>
              {isSuperAdmin && (
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings" className="flex items-center gap-2">
                    <Settings2 className="w-4 h-4" /> Control Center
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive flex items-center gap-2">
                <LogOut className="w-4 h-4" /> Terminate Session
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AddStudentDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
    </header>
  );
}
