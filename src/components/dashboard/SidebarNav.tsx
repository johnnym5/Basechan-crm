"use client";

import { 
  LayoutDashboard, 
  Users, 
  WalletCards, 
  LogOut, 
  FileText,
  Building2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

const navItems = [
  { id: "overview", name: "Dashboard", icon: LayoutDashboard },
  { id: "students", name: "Students", icon: Users },
  { id: "pof", name: "Proof of Funds", icon: WalletCards },
  { id: "reports", name: "Reports", icon: FileText },
];

interface SidebarNavProps {
  activeTab: string;
  onTabChange: (id: string) => void;
}

export function SidebarNav({ activeTab, onTabChange }: SidebarNavProps) {
  const { profile } = useAuth();

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground w-64 fixed left-0 top-0 z-40">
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
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-bsi group",
                isActive 
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md" 
                  : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className={cn("w-5 h-5", !isActive && "text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground")} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-sidebar-border">
        <div className="mb-4 px-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-primary">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">{profile?.name || "Staff Member"}</p>
            <p className="text-xs text-sidebar-foreground/50 capitalize">{profile?.role}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          onClick={handleLogout}
          className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-red-400 hover:bg-red-400/10"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Button>
      </div>
    </div>
  );
}
