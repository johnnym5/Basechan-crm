"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Kanban,
  CheckSquare,
  Settings,
  ChevronRight,
  WalletCards,
  Building2,
  Search,
  FileText,
  Plane,
  Globe,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { FEATURE_TEMPLATES } from '@/lib/rbac';

export const NAV_ITEMS = [
  { id: 'overview',      name: 'Dashboard',    href: '/dashboard',               icon: LayoutDashboard, studentName: 'My Portal',      agentName: 'Agent Portal' },
  { id: 'students',      name: 'Student Hub',  href: '/dashboard/students',      icon: Users,           agentName: 'My Students',      auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations', 'finance'] },
  { id: 'discovery',     name: 'Discovery',    href: '/dashboard/discovery',     icon: Globe,           auth: ['admin', 'superadmin', 'counselor', 'operations'] },
  { id: 'attendance',    name: 'Attendance',   href: '/dashboard/attendance',    icon: CheckCircle2,    auth: ['admin', 'superadmin', 'teacher', 'operations', 'counselor'] },
  { id: 'institutions',  name: 'Universities', href: '/dashboard/institutions',  icon: Building2,       auth: ['admin', 'superadmin', 'operations', 'counselor'] },
  { id: 'pipeline',      name: 'Pipelines',    href: '/dashboard/pipeline',      icon: Kanban,          auth: ['admin', 'superadmin', 'operations'] },
  { id: 'tasks',         name: 'Task Center',  href: '/dashboard/tasks',         icon: CheckSquare,     auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance'] },
  { id: 'finance',       name: 'Financial Hub',href: '/dashboard/finance',       icon: WalletCards,     auth: ['admin', 'superadmin', 'finance'] },
  { id: 'settings',      name: 'Admin Center', href: '/dashboard/settings',      icon: Settings,        auth: ['admin', 'superadmin'] },
  { id: 'programs',      name: 'Course Search',href: '/dashboard/programs',      icon: Search },
  { id: 'applications',  name: 'Applications', href: '/dashboard/applications',  icon: FileText,        studentName: 'My Applications', auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance', 'student'] },
  { id: 'visa',          name: 'Visa Command', href: '/dashboard/visa',          icon: Plane,           auth: ['admin', 'superadmin', 'counselor', 'operations'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { profile, isAdmin, isStudent, isAgent, featureStatus } = useAuth();

  // 1. Role-based nav filtering
  const filteredNavItems = NAV_ITEMS.filter(item => {
    if (!item.auth) return true; // Public nav items visible to all
    if (!profile) return false;
    return item.auth.includes(profile.role);
  });

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-16 hover:w-64 transition-all duration-300 group flex flex-col bg-[#0d1e30] dark:bg-slate-950 border-r border-white/5 shadow-2xl overflow-hidden">
      {/* Logo */}
      <div className="flex items-center gap-4 px-3 group-hover:px-5 py-5 border-b border-white/5 transition-all duration-300 shrink-0">
        <div className="w-10 h-10 rounded-2xl bg-[#cab348] flex items-center justify-center shrink-0 shadow-lg">
          <Image src="/logo.png" alt="Basechan" width={28} height={28} className="object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden whitespace-nowrap">
          <p className="text-white font-black text-sm uppercase tracking-widest leading-none">Basechan</p>
          <p className="text-[#cab348] text-[9px] font-black uppercase tracking-[0.3em] mt-0.5">CRM</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto scrollbar-hide">
        {filteredNavItems.map((item) => {
          const [itemPath] = item.href.split('?');

          let isActive = false;
          if (itemPath === '/dashboard') {
            isActive = pathname === '/dashboard';
          } else {
            isActive = pathname.startsWith(itemPath);
          }

          const Icon = item.icon;
          const displayName = isStudent && item.studentName
            ? item.studentName
            : (isAgent && item.agentName ? item.agentName : item.name);

          // Feature gate
          const isDisabled = featureStatus ? featureStatus(item.id) === 'disabled' : false;

          return (
            <Link
              key={item.id}
              href={isDisabled ? '#' : item.href}
              className={cn(
                "flex items-center justify-between px-6 group-hover:px-4 py-3.5 rounded-xl transition-all duration-300 group/item relative overflow-hidden",
                isActive
                  ? "bg-[#cab348] text-[#0d1e30] shadow-lg border border-slate-200 dark:border-white/20"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40",
                isDisabled && "opacity-40 grayscale cursor-not-allowed pointer-events-none"
              )}
            >
              <div className="flex items-center gap-4 z-10 shrink-0">
                <Icon className={cn("w-5 h-5 transition-transform group-hover/item:scale-110 shrink-0", isActive ? "text-[#0d1e30]" : "text-[#cab348]/50")} />
                <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap hidden md:block">
                  {displayName}
                  {isDisabled && <Lock className="inline w-2.5 h-2.5 ml-2 opacity-50" />}
                </span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 z-10 animate-in slide-in-from-left-2 duration-300 opacity-0 group-hover:opacity-100" />}
            </Link>
          );
        })}
      </nav>

      {/* User profile footer */}
      <div className="p-4 group-hover:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 mt-auto transition-all duration-300">
        <Link href="/dashboard/profile" className="flex items-center gap-4 p-1.5 group-hover:p-2 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 transition-all duration-300 overflow-hidden hover:bg-slate-200 dark:hover:bg-white/10">
          <div className="w-10 h-10 rounded-xl bg-[#cab348] flex items-center justify-center text-xs font-black text-[#0d1e30] border-2 border-white/10 shadow-xl shrink-0">
            {(profile?.fullName || profile?.name || 'US').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap hidden md:block">
            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">{profile?.fullName || profile?.name || 'User'}</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <p className="text-slate-500 text-[9px] truncate uppercase font-black tracking-tighter">Online</p>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
