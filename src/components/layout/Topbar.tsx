"use client";

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { 
  Search, 
  User, 
  LogOut, 
  UserCircle,
  Menu,
  Zap,
  Link as LinkIcon,
  UserPlus,
  ChevronDown,
  Settings2,
  Target,
  Receipt,
  ListTodo
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { getInitials } from '@/lib/utils';
import { AddStudentDialog } from '@/components/students/AddStudentDialog';
import { AddLeadDialog } from '@/components/leads/AddLeadDialog';
import { AddInvoiceDialog } from '@/components/finance/AddInvoiceDialog';
import { AddTaskDialog } from '@/components/tasks/AddTaskDialog';
import { ConnectExistingDialog } from '@/components/layout/ConnectExistingDialog';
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
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function Topbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isAddInvoiceOpen, setIsAddInvoiceOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isConnectDialogOpen, setIsConnectDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { students } = useStudents();
  const { profile, isStudent, logout, isSuperAdmin } = useAuth();
  const searchRef = useRef<HTMLDivElement>(null);
  const logoData = PlaceHolderImages.find(img => img.id === 'app-logo');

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
    <header className="h-20 border-b bg-background/80 backdrop-blur-md flex items-center justify-between px-4 md:px-10 sticky top-0 z-30">
      <div className="flex items-center gap-4">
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
                  <div className="shrink-0 w-10 h-10">
                    {logoData && (
                      <Image 
                        src={logoData.imageUrl} 
                        alt="Logo" 
                        width={40} 
                        height={40} 
                        className="object-contain"
                        data-ai-hint={logoData.imageHint}
                      />
                    )}
                  </div>
                  <span className="text-xl font-black tracking-tighter uppercase">basechan crm</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-4 px-4 py-3.5 rounded-xl font-black uppercase text-[10px] tracking-widest text-slate-400 hover:text-white"
                    >
                      <Icon className="w-5 h-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </SheetContent>
        </Sheet>

        {!isStudent && (
          <div className="relative w-full max-w-[450px] group hidden md:block" ref={searchRef}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search student database..." 
              className="pl-12 h-11 bg-input border-none rounded-2xl text-sm font-medium"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
            />
            {showResults && filteredStudents.length > 0 && (
              <div className="absolute top-full left-0 w-full mt-2 bg-popover border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                {filteredStudents.map((student) => (
                  <Link 
                    key={student.id} 
                    href={`/dashboard/students/profile/?id=${student.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-muted transition-colors border-b last:border-0"
                    onClick={() => setShowResults(false)}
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
        )}
      </div>
      
      <div className="flex items-center gap-2 md:gap-6">
        <NotificationDropdown />
        
        <div className="flex items-center gap-2 md:gap-4">
          {!isStudent && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="rounded-xl flex items-center gap-2.5 px-3 md:px-6 h-10 md:h-11 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20">
                  <Zap className="w-4 h-4" />
                  <span className="hidden sm:inline">Quick Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl">
                <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Operational Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setIsAddStudentOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <UserPlus className="w-4 h-4 text-primary" /> Register New Student
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsAddLeadOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <Target className="w-4 h-4 text-amber-500" /> Capture New Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsConnectDialogOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <LinkIcon className="w-4 h-4 text-green-600" /> Connect Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Admin Tools</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setIsAddInvoiceOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <Receipt className="w-4 h-4 text-blue-600" /> Generate Voucher
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsAddTaskOpen(true)} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                  <ListTodo className="w-4 h-4 text-purple-600" /> Assign Directive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 md:h-11 md:w-11 rounded-xl p-0 overflow-hidden border border-border shadow-sm transition-bsi">
                <div className="w-full h-full bg-primary flex items-center justify-center text-white font-black text-xs">
                  {getInitials(profile?.fullName || 'User')}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mt-2" align="end">
              <DropdownMenuLabel>
                <p className="text-sm font-black uppercase">{profile?.fullName}</p>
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

      <AddStudentDialog open={isAddStudentOpen} onOpenChange={setIsAddStudentOpen} />
      <AddLeadDialog open={isAddLeadOpen} onOpenChange={setIsAddLeadOpen} />
      <AddInvoiceDialog open={isAddInvoiceOpen} onOpenChange={setIsAddInvoiceOpen} />
      <AddTaskDialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen} />
      <ConnectExistingDialog open={isConnectDialogOpen} onOpenChange={setIsConnectDialogOpen} />
    </header>
  );
}
