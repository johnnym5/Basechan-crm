
"use client";

import { 
  LayoutDashboard, 
  Users, 
  WalletCards, 
  LogOut, 
  FileText,
  Building2,
  Settings,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { Button } from "@/components/ui/button";

const navItems = [
  { id: "overview", name: "Dashboard", icon: LayoutDashboard },
  { id: "students", name: "Student CRM", icon: Users },
  { id: "pof", name: "POF Tracker", icon: WalletCards },
  { id: "reports", name: "Reports", icon: FileText },
  { id: "admin", name: "Admin Center", icon: ShieldCheck, adminOnly: true },
  { id: "settings", name: "Settings", icon: Settings },
];

export function SidebarNav() {
  const { profile, isAdmin } = useAuth();
  const { activeTab, setActiveTab } = useTab();

  const handleLogout = () => {
    signOut(auth);
  };

  const filteredNavItems = navItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <div className="hidden md:flex flex-col h-full bg-sidebar text-sidebar-foreground w-64 fixed left-0 top-0 z-40 border-r border-sidebar-border/30">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg border border-white/10">
          <Building2 className="text-secondary w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">BSIhub</h1>
          <p className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50">Basechan Intl.</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 group uppercase tracking-tighter",
                isActive 
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-primary/20" 
                  : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground opacity-60 hover:opacity-100"
              )}
            >
              <Icon className={cn("w-5 h-5", !isActive && "text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground")} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="p-6 mt-auto border-t border-sidebar-border/30">
        <div className="mb-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-sm font-bold text-primary shadow-inner">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate">{profile?.name || "Staff Member"}</p>
            <p className="text-[10px] text-sidebar-foreground/40 font-bold uppercase tracking-widest">{profile?.role}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          onClick={handleLogout}
          className="w-full justify-start gap-3 text-sidebar-foreground/60 hover:text-red-400 hover:bg-red-400/10 font-bold text-xs uppercase tracking-widest"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Button>
      </div>
    </div>
  );
}
