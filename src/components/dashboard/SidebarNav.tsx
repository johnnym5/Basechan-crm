
"use client";

import { 
  LayoutDashboard, 
  Users, 
  WalletCards, 
  LogOut, 
  Building2,
  Settings,
  ShieldCheck,
  UserCheck,
  X,
  GraduationCap,
  SearchCheck,
  FileSearch
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { id: "overview", name: "Overview", icon: LayoutDashboard },
  { id: "students", name: "Student Hub", icon: Users }, 
  { id: "intelligence", name: "Intelligence Hub", icon: FileSearch },
  { id: "pof", name: "POF Tracker", icon: WalletCards, permissionKey: 'showPOF' },
  { id: "counselors", name: "Counselors Hub", icon: UserCheck, adminOnly: true },
  { id: "admin", name: "Admin Center", icon: ShieldCheck, adminOnly: true },
  { id: "settings", name: "Profile", icon: Settings },
];

interface NavContentProps {
  onClose?: () => void;
}

export function NavContent({ onClose }: NavContentProps) {
  const { profile, isAdmin, isSuperAdmin, isCounselor, isStudent } = useAuth();
  const { activeTab, setActiveTab } = useTab();

  const handleLogout = () => {
    signOut(auth);
  };

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    if (onClose) onClose();
  };

  const filteredNavItems = navItems.filter(item => {
    if (isSuperAdmin) return true;
    
    // Students only see My Hub and Settings
    if (isStudent) {
      return ['overview', 'settings'].includes(item.id);
    }

    // Admins audit via Counselors Hub, skip Student Hub
    if (isAdmin && item.id === 'students') return false;

    if (item.adminOnly && !isAdmin) return false;
    
    // Counselors see Student Hub and Intelligence
    if (item.id === 'students' && !isCounselor && !isAdmin) return false;

    if (item.permissionKey && profile?.permissions) {
      return !!(profile.permissions as any)[item.permissionKey];
    }
    
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      <div className="p-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg border border-white/10 transform -rotate-3">
            <Building2 className="text-secondary w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter leading-none">BSIhub</h1>
            <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-sidebar-foreground/40 mt-1">
              {isStudent ? 'User Portal' : 'Enterprise'}
            </p>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden text-sidebar-foreground/60">
            <X className="w-6 h-6" />
          </Button>
        )}
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        <div className="px-4 mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-sidebar-foreground/20">Authorized Portals</div>
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          let name = item.name;

          if (isStudent && item.id === 'overview') name = 'My Hub';

          return (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-xs font-bold transition-all duration-300 group uppercase tracking-widest relative overflow-hidden text-left",
                isActive 
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-2xl shadow-primary/40 scale-105 z-10" 
                  : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground opacity-60 hover:opacity-100"
              )}
            >
              <Icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", !isActive && "text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground")} />
              {name}
            </button>
          );
        })}
      </nav>

      <div className="p-6 mt-auto border-t border-sidebar-border/30 bg-black/10">
        <div className="mb-8 flex items-center gap-4 p-2">
          <div className="w-11 h-11 rounded-2xl bg-secondary flex items-center justify-center text-sm font-bold text-primary shadow-xl border-2 border-white/10 shrink-0">
            {getInitials(profile?.name || 'User')}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate leading-none mb-1">{profile?.name || "User"}</p>
            <Badge variant="outline" className="text-[8px] border-white/10 text-white/40 uppercase font-black px-1.5 py-0">
              {profile?.role}
            </Badge>
          </div>
        </div>
        <Button 
          variant="ghost" 
          onClick={handleLogout}
          className="w-full justify-start gap-4 text-sidebar-foreground/40 hover:text-red-400 hover:bg-red-400/10 font-bold text-[10px] uppercase tracking-widest h-12 rounded-xl transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Terminate Session
        </Button>
      </div>
    </div>
  );
}

export function SidebarNav() {
  return (
    <div className="hidden md:flex flex-col h-full w-64 fixed left-0 top-0 z-40 border-r border-sidebar-border/30">
      <NavContent />
    </div>
  );
}
