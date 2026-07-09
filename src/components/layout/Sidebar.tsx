"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Kanban, 
  CheckSquare, 
  BarChart3, 
  Settings,
  ChevronRight,
  WalletCards,
  MessageSquare,
  Building2,
  Search,
  FileText,
  ShieldCheck,
  CreditCard,
  Plane,
  Target,
  Globe,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { FEATURE_TEMPLATES } from '@/lib/rbac';

export const NAV_ITEMS = [
  { id: 'overview', name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, studentName: 'My Portal', agentName: 'Agent Portal' },
  { id: 'leads', name: 'Admissions Inflow', href: '/dashboard/students/?view=leads', icon: Target, agentName: 'Leads Queue', auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations'] },
  { id: 'students', name: 'Student Hub', href: '/dashboard/students', icon: Users, agentName: 'My Students', auth: ['admin', 'superadmin', 'counselor', 'agent', 'operations', 'finance'] },
  { id: 'discovery', name: 'Discovery', href: '/dashboard/discovery', icon: Globe, auth: ['admin', 'superadmin', 'counselor', 'operations'] },
  { id: 'attendance', name: 'Attendance', href: '/dashboard/attendance', icon: CheckCircle2, auth: ['admin', 'superadmin', 'teacher', 'operations', 'counselor'] },
  { id: 'institutions', name: 'Universities', href: '/dashboard/institutions', icon: Building2, auth: ['admin', 'superadmin', 'operations', 'counselor'] },
  { id: 'pipeline', name: 'Pipelines', href: '/dashboard/pipeline', icon: Kanban, auth: ['admin', 'superadmin', 'operations'] },
  { id: 'tasks', name: 'Task Center', href: '/dashboard/tasks', icon: CheckSquare, auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance'] },
  { id: 'finance', name: 'Financial Hub', href: '/dashboard/finance', icon: WalletCards, auth: ['admin', 'superadmin', 'finance'] },
  { id: 'settings', name: 'Admin Center', href: '/dashboard/settings', icon: Settings, auth: ['admin', 'superadmin'] },
  { id: 'programs', name: 'Course Search', href: '/dashboard/programs', icon: Search },
  { id: 'applications', name: 'Applications', href: '/dashboard/applications', icon: FileText, studentName: 'My Applications', auth: ['admin', 'superadmin', 'counselor', 'operations', 'finance', 'student'] },
  { id: 'documents', name: 'My Files', href: '/dashboard/documents', icon: ShieldCheck, auth: ['student'] },
  { id: 'services', name: 'Support', href: '/dashboard/services', icon: Plane, auth: ['student'] },
  { id: 'visa', name: 'Visa Tracker', href: '/dashboard/visa', icon: CreditCard, auth: ['admin', 'superadmin', 'operations', 'counselor'] },
  { id: 'messages', name: 'Inbox', href: '/dashboard/messages', icon: MessageSquare, agentName: 'Messages' },
  { id: 'commissions', name: 'Earnings', href: '/dashboard/commissions', icon: CreditCard, auth: ['agent', 'sub-agent'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { profile, isStudent, isAgent } = useAuth();
  const logoData = PlaceHolderImages.find(img => img.id === 'app-logo');

  const resolvedRole = profile?.role || 'student';
  const roleTemplate = FEATURE_TEMPLATES[resolvedRole] || FEATURE_TEMPLATES.student;
  const featureStatus = (itemId: string) => {
    if (profile?.features && profile.features[itemId]) {
      return profile.features[itemId];
    }
    return roleTemplate[itemId] ?? 'hidden';
  };

  const filteredNavItems = NAV_ITEMS.filter(item => {
    // 1. Role-based baseline
    if (item.auth && !item.auth.includes(resolvedRole)) {
      if (resolvedRole !== 'superadmin' && resolvedRole !== 'admin') {
        return false;
      }
    }

    // 2. Individual Feature Overrides (Hidden)
    if (featureStatus(item.id) === 'hidden') {
      return false;
    }

    return true;
  });

  return (
    <aside className="hidden md:flex w-20 hover:w-64 bg-slate-200 dark:bg-slate-900 h-screen flex-col fixed left-0 top-0 z-50 border-r border-slate-300 dark:border-slate-950 shadow-2xl transition-all duration-300 group overflow-x-hidden">
      <div className="p-4 group-hover:p-6 flex items-center gap-4 transition-all duration-300">
        <div className="shrink-0 w-12 h-12 flex items-center justify-center">
          {logoData && (
            <Image 
              src={logoData.imageUrl} 
              alt="Logo" 
              width={48} 
              height={48} 
              className="object-contain"
              data-ai-hint={logoData.imageHint}
            />
          )}
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden text-left">
          <h1 className="text-xl font-black tracking-tighter text-slate-900 dark:text-white leading-none uppercase">basechan crm</h1>
          <p className="text-[9px] uppercase font-black tracking-[0.3em] text-[#cab348] mt-1 opacity-80">
            {isStudent ? 'User Portal' : isAgent ? 'Agent Portal' : 'Staff Portal'}
          </p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto scrollbar-hide">
        {filteredNavItems.map((item) => {
          const [itemPath, itemQuery] = item.href.split('?');
          const itemView = itemQuery?.split('=')[1];
          const currentView = searchParams.get('view');

          let isActive = false;
          if (itemView) {
            isActive = pathname === itemPath && currentView === itemView;
          } else if (itemPath === '/dashboard') {
            isActive = pathname === '/dashboard';
          } else {
            isActive = pathname.startsWith(itemPath) && currentView !== 'leads';
          }

          const Icon = item.icon;
          const displayName = isStudent && item.studentName ? item.studentName : (isAgent && item.agentName ? item.agentName : item.name);
          
          // 3. Individual Feature Overrides (Disabled)
          const isDisabled = featureStatus(item.id) === 'disabled';

          return (
            <Link
              key={item.name}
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
      
      <div className="p-4 group-hover:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 mt-auto transition-all duration-300">
        <Link href="/dashboard/profile" className="flex items-center gap-4 p-1.5 group-hover:p-2 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 transition-all duration-300 overflow-hidden hover:bg-slate-200 dark:hover:bg-white/10">
          <div className="w-10 h-10 rounded-xl bg-[#cab348] flex items-center justify-center text-xs font-black text-[#0d1e30] border-2 border-white/10 shadow-xl shrink-0">
            {(profile?.fullName || profile?.name || 'US').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap hidden md:block">
            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">{profile?.fullName || profile?.name || 'User'}</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <p className="text-slate-500 text-[9px] truncate uppercase font-black tracking-tighter">
                Online
              </p>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
