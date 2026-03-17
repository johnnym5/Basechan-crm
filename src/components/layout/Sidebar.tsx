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
  GraduationCap
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Students', href: '/dashboard/students', icon: Users },
  { name: 'Pipeline', href: '/dashboard/pipeline', icon: Kanban },
  { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { name: 'Reports', href: '/dashboard/reports', icon: BarChart3 },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 sidebar-dark h-screen flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-primary p-2 rounded-lg shadow-lg terminal-glow">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">BSIHub</h1>
          <p className="text-[9px] uppercase font-bold tracking-[0.2em] text-[#D4AF37]">Agency Terminal</p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all duration-200",
                isActive 
                  ? "sidebar-item-active" 
                  : "text-gray-400 hover:text-white hover:bg-gray-800/50"
              )}
            >
              <Icon className={cn("w-4 h-4", isActive ? "text-white" : "text-[#D4AF37]/60")} />
              {item.name}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-6 border-t border-gray-800 bg-gray-900/50 mt-auto">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white shadow-sm border border-white/10">
            AD
          </div>
          <div className="text-sm overflow-hidden">
            <p className="text-[10px] font-bold text-white uppercase tracking-wide truncate">Admin User</p>
            <p className="text-gray-500 text-[9px] truncate uppercase font-bold tracking-tighter">System Node</p>
          </div>
        </div>
      </div>
    </aside>
  );
}