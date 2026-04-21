
"use client";

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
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
  Building2,
  Search,
  FileText,
  ShieldCheck,
  CreditCard,
  Plane,
  Briefcase,
  CheckCircle2,
  Target,
  Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

/**
 * Global Navigation simplified for production.
 * Separated Admissions Inflow (Leads) from Student Hub (Registry).
 */
export const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, studentName: 'My Hub', agentName: 'Agent Portal' },
  { name: 'Admissions Inflow', href: '/dashboard/students/?view=leads', icon: Target, agentName: 'Inflow Queue', auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations'] },
  { name: 'Student Hub', href: '/dashboard/students', icon: Users, agentName: 'My Students', auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations', 'finance'] },
  { name: 'Discovery', href: '/dashboard/discovery', icon: Globe, auth: ['admin', 'superadmin', 'counselor', 'operations'] },
  { name: 'Attendance', href: '/dashboard/attendance', icon: CheckCircle2, auth: ['admin', 'superadmin', 'teacher', 'operations', 'counselor'] },
  { name: 'Universities', href: '/dashboard/institutions', icon: Building2, auth: ['admin', 'superadmin', 'operations', 'counselor'] },
  { name: 'Pipelines', href: '/dashboard/pipeline', icon: Kanban, auth: ['admin', 'superadmin', 'operations'] },
  { name: 'Task Center', href: '/dashboard/tasks', icon: CheckSquare, auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance'] },
  { name: 'Financial Hub', href: '/dashboard/finance', icon: WalletCards, auth: ['admin', 'superadmin', 'finance'] },
  { name: 'Analytics', href: '/dashboard/reports', icon: BarChart3, auth: ['admin', 'superadmin'] },
  { name: 'Admin Center', href: '/dashboard/settings', icon: Settings, auth: ['admin', 'superadmin'] },
  { name: 'Course Search', href: '/dashboard/programs', icon: Search },
  { name: 'My Applications', href: '/dashboard/applications', icon: FileText, auth: ['student'] },
  { name: 'My Files', href: '/dashboard/documents', icon: ShieldCheck, auth: ['student'] },
  { name: 'Support', href: '/dashboard/services', icon: Plane, auth: ['student'] },
  { name: 'Visa Tracker', href: '/dashboard/visa', icon: CreditCard, auth: ['admin', 'superadmin', 'operations', 'counselor'] },
  { name: 'Inbox', href: '/dashboard/messages', icon: MessageSquare, agentName: 'Messages' },
  { name: 'Earnings', href: '/dashboard/commissions', icon: CreditCard, auth: ['agent', 'sub-agent'] },
];

/**
 * BSIhub Navigation Sidebar
 * Distinguishes between recruitment inflow and established student registries.
 */
export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { profile, isStudent, isAgent } = useAuth();

  const filteredNavItems = NAV_ITEMS.filter(item => {
    if (!item.auth) return true;
    const userRole = profile?.role || 'student';
    return item.auth.includes(userRole);
  });

  return (
    <aside className="hidden md:flex w-20 hover:w-64 sidebar-dark h-screen flex-col fixed left-0 top-0 z-50 border-r border-slate-800 dark:border-slate-900 shadow-2xl transition-all duration-300 group overflow-x-hidden">
      <div className="p-5 group-hover:p-8 flex items-center gap-4 transition-all duration-300">
        <div className="bg-primary p-2.5 rounded-2xl shadow-lg shrink-0">
          <GraduationCap className="w-7 h-7 text-white" />
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden text-left">
          <h1 className="text-2xl font-black tracking-tighter text-white leading-none">BSIhub</h1>
          <p className="text-[9px] uppercase font-black tracking-[0.3em] text-[#D4AF37] mt-1 opacity-80">
            {isStudent ? 'User Portal' : isAgent ? 'Agent Terminal' : 'Staff Terminal'}
          </p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto scrollbar-hide">
        {filteredNavItems.map((item) => {
          // Precise Active State Logic for Inflow vs Hub
          const [itemPath, itemQuery] = item.href.split('?');
          const itemView = itemQuery?.split('=')[1];
          const currentView = searchParams.get('view');

          let isActive = false;
          if (itemView) {
            // Case: Link has a specific view (e.g., Admissions Inflow)
            isActive = pathname === itemPath && currentView === itemView;
          } else if (itemPath === '/dashboard') {
            // Case: Dashboard Home
            isActive = pathname === '/dashboard';
          } else {
            // Case: Standard link (e.g., Student Hub)
            // Active if base path matches AND not currently in a sub-view like 'leads'
            isActive = pathname.startsWith(itemPath) && currentView !== 'leads';
          }

          const Icon = item.icon;
          const displayName = isStudent && item.studentName ? item.studentName : (isAgent && item.agentName ? item.agentName : item.name);
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-6 group-hover:px-4 py-3.5 rounded-xl transition-all duration-300 group/item relative overflow-hidden",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-lg border border-white/20" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              )}
            >
              <div className="flex items-center gap-4 z-10 shrink-0">
                <Icon className={cn("w-5 h-5 transition-transform group-hover/item:scale-110 shrink-0", isActive ? "text-white" : "text-[#D4AF37]/50")} />
                <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap hidden md:block">
                  {displayName}
                </span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 z-10 animate-in slide-in-from-left-2 duration-300 opacity-0 group-hover:opacity-100" />}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 group-hover:p-6 border-t border-slate-800 bg-slate-900/40 mt-auto transition-all duration-300">
        <Link href="/dashboard/profile" className="flex items-center gap-4 p-1.5 group-hover:p-2 rounded-2xl bg-white/5 border border-white/5 transition-all duration-300 overflow-hidden hover:bg-white/10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-xs font-black text-white border-2 border-white/10 shadow-xl shrink-0">
            {(profile?.fullName || profile?.name || 'US').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap hidden md:block">
            <p className="text-[10px] font-black text-white uppercase tracking-wider truncate">{profile?.fullName || profile?.name || 'User'}</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <p className="text-slate-500 text-[9px] truncate uppercase font-black tracking-tighter">
                Session Active
              </p>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
