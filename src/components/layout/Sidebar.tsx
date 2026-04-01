"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Kanban, 
  CheckSquare, 
  BarChart3, 
  Settings,
  GraduationCap,
  ChevronRight,
  WalletCards,
  MessageSquare,
  UserCircle,
  Building2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

/**
 * BSIHub Hover-Expand Sidebar
 * - Collapses to 80px (icons-only) by default.
 * - Expands to 256px on hover.
 */
export const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, studentName: 'My Hub' },
  { name: 'Students', href: '/dashboard/students', icon: Users, hide: 'student' },
  { name: 'Institutions', href: '/dashboard/institutions', icon: Building2, hide: 'student' },
  { name: 'Pipeline', href: '/dashboard/pipeline', icon: Kanban, hide: 'student' },
  { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare, hide: 'student' },
  { name: 'Financial Hub', href: '/dashboard/finance', icon: WalletCards, hide: 'student' },
  { name: 'Staff Chat', href: '/dashboard/messages', icon: MessageSquare, hide: 'student' },
  { name: 'Reports', href: '/dashboard/reports', icon: BarChart3, hide: 'student' },
  { name: 'My Profile', href: '/dashboard/profile', icon: UserCircle },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings, hide: 'student', adminOnly: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isStudent, isAdmin, profile } = useAuth();

  return (
    <aside className="hidden md:flex w-20 hover:w-64 sidebar-dark h-screen flex-col fixed left-0 top-0 z-50 border-r border-slate-800 dark:border-slate-900 shadow-2xl transition-all duration-300 group overflow-x-hidden">
      {/* Branding Node */}
      <div className="p-5 group-hover:p-8 flex items-center gap-4 transition-all duration-300">
        <div className="bg-primary p-2.5 rounded-2xl shadow-lg transform -rotate-3 transition-transform hover:rotate-0 shrink-0">
          <GraduationCap className="w-7 h-7 text-white" />
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden">
          <h1 className="text-2xl font-black tracking-tighter text-white leading-none">BSIHub</h1>
          <p className="text-[9px] uppercase font-black tracking-[0.3em] text-[#D4AF37] mt-1 opacity-80">
            {isStudent ? 'Student Portal' : 'Operational Hub'}
          </p>
        </div>
      </div>
      
      {/* Navigation Node */}
      <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto scrollbar-hide">
        <div className="px-4 mb-4 text-[9px] font-black uppercase tracking-[0.4em] text-slate-500/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
          {isStudent ? 'Your Dashboard' : 'Authorized Command'}
        </div>
        {NAV_ITEMS.filter(item => {
          if (isStudent && item.hide === 'student') return false;
          if (item.adminOnly && !isAdmin) return false;
          return true;
        }).map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;
          const displayName = isStudent && item.studentName ? item.studentName : item.name;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-6 group-hover:px-4 py-3.5 rounded-xl transition-all duration-300 group/item relative overflow-hidden",
                isActive 
                  ? "sidebar-item-active" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              )}
            >
              <div className="flex items-center gap-4 z-10 shrink-0">
                <Icon className={cn("w-5 h-5 transition-transform group-hover/item:scale-110 shrink-0", isActive ? "text-white" : "text-[#D4AF37]/50")} />
                <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden">
                  {displayName}
                </span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 z-10 animate-in slide-in-from-left-2 duration-300 opacity-0 group-hover:opacity-100" />}
            </Link>
          );
        }).filter(Boolean)}
      </nav>
      
      {/* Personnel Node */}
      <div className="p-4 group-hover:p-6 border-t border-slate-800 bg-slate-900/40 mt-auto transition-all duration-300">
        <Link href="/dashboard/profile" className="flex items-center gap-4 p-1.5 group-hover:p-2 rounded-2xl bg-white/5 border border-white/5 transition-all duration-300 overflow-hidden hover:bg-white/10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-xs font-black text-white border-2 border-white/10 shadow-xl shrink-0">
            {profile?.name?.slice(0, 2).toUpperCase() || 'ST'}
          </div>
          <div className="min-w-0 flex-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden">
            <p className="text-[10px] font-black text-white uppercase tracking-wider truncate">{profile?.name || 'Authorized User'}</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <p className="text-slate-500 text-[9px] truncate uppercase font-black tracking-tighter">
                {isStudent ? 'Portal Access' : 'Terminal Online'}
              </p>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
