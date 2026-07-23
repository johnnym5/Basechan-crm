"use client";

import { useState } from 'react';
import { 
  LogOut, 
  UserCircle,
  Settings2,
  Languages
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { getInitials } from '@/lib/utils';
import { ConnectExistingDialog } from '@/components/layout/ConnectExistingDialog';
import { NotificationDropdown } from './NotificationDropdown';
import { SyncManager } from './SyncManager';
import { GlobalActionsMenu } from './GlobalActionsMenu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Topbar() {
  const [isConnectDialogOpen, setIsConnectDialogOpen] = useState(false);
  const { profile, isStudent, logout, isSuperAdmin } = useAuth();

  return (
    <header className="h-16 md:h-20 border-b bg-background/80 backdrop-blur-md flex items-center justify-between px-3 md:px-10 sticky top-0 z-30">
      {/* Brand Title / Left Container */}
      <div className="flex items-center gap-2 md:gap-4">
        <h2 className="text-base font-bold tracking-tight text-foreground/80 hidden sm:block">
          Basechan CRM
        </h2>
      </div>
      
      {/* Right Side Header Items */}
      <div className="flex items-center gap-2 md:gap-4 ml-auto">
        {/* Dynamic Interactive Sync & Connection Status Manager */}
        <SyncManager />

        <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-muted/50 rounded-full h-9 w-9 md:h-11 md:w-11">
          <Languages className="w-5 h-5" />
        </Button>

        <NotificationDropdown />
        
        <div className="flex items-center gap-1 md:gap-3">
          {!isStudent && <GlobalActionsMenu />}

          {/* User Profile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 md:h-11 md:w-11 rounded-full p-0 overflow-hidden border border-border shadow-sm">
                <div className="w-full h-full bg-primary flex items-center justify-center text-white font-black text-[10px] md:text-xs">
                  {getInitials(profile?.fullName || 'User')}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mt-2 rounded-2xl" align="end">
              <DropdownMenuLabel className="p-3">
                <p className="text-sm font-black uppercase truncate">{profile?.fullName}</p>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">{profile?.role}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link href="/dashboard/profile" className="flex items-center gap-2 p-2.5 font-medium"><UserCircle className="w-4 h-4" /> Profile</Link></DropdownMenuItem>
              {isSuperAdmin && <DropdownMenuItem asChild><Link href="/dashboard/settings" className="flex items-center gap-2 p-2.5 font-medium"><Settings2 className="w-4 h-4" /> Settings</Link></DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive flex items-center gap-2 p-2.5 font-medium"><LogOut className="w-4 h-4" /> Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <ConnectExistingDialog open={isConnectDialogOpen} onOpenChange={setIsConnectDialogOpen} />
    </header>
  );
}
