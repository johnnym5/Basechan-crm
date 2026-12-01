"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  Headphones,
  Home,
  MessageSquare,
  Plane,
  UserRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { OfflineIndicator } from "@/components/resilience/OfflineIndicator";

const portalLinks: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Overview", href: "/dashboard", icon: Home },
  { label: "Documents", href: "/dashboard/documents", icon: FileText },
  { label: "Shortlisted Programs", href: "/dashboard/programs", icon: BookOpen },
  { label: "Applications", href: "/dashboard/admissions", icon: ClipboardList },
  { label: "Conversations", href: "/dashboard/messages", icon: MessageSquare },
  { label: "Counselling", href: "/dashboard/counsellings", icon: Headphones },
  { label: "Reminders", href: "/dashboard/tasks", icon: CalendarDays },
  { label: "Payments", href: "/dashboard/finance", icon: WalletCards },
  { label: "Visa guidance", href: "/dashboard/visa", icon: Plane },
  { label: "My profile", href: "/dashboard/profile", icon: UserRound },
];

function PortalLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return <nav aria-label="Student portal" className={cn(mobile ? "flex gap-1 overflow-x-auto px-2 py-2" : "space-y-1 px-2 py-3")}>
    {portalLinks.map((item) => {
      const Icon = item.icon;
      const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
      return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex shrink-0 items-center gap-2.5 rounded-md text-sm transition-colors", mobile ? "min-h-10 px-3" : "min-h-10 px-3", active ? "bg-blue-50 font-medium text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}><Icon className="size-4 shrink-0" /><span className={mobile ? "whitespace-nowrap" : "truncate"}>{item.label}</span></Link>;
    })}
  </nav>;
}

export function StudentPortalShell({ children }: { children: React.ReactNode }) {
  const { profile, logout, trustedIdentity } = useAuth();
  const accountLabel = trustedIdentity?.role === "parent" ? "Parent portal" : "Student portal";

  return <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
    <header className="fixed inset-x-0 top-0 z-40 flex h-11 items-center justify-between bg-[#102145] px-4 text-white sm:px-6">
      <Link href="/dashboard" className="flex h-10 items-center"><Image src="/images/logo.png" alt="Basechan" width={40} height={40} className="size-9 rounded-full bg-white object-contain" priority /></Link>
      <div className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-white/15 text-[10px] font-semibold">{(profile?.fullName || profile?.email || "S").slice(0, 1).toUpperCase()}</span><div className="hidden leading-tight sm:block"><p className="text-xs font-semibold">{profile?.fullName || profile?.email || "Student"}</p><p className="text-[10px] text-blue-100">{accountLabel}</p></div><button type="button" onClick={() => void logout()} className="ml-2 rounded-md px-2 py-1 text-xs text-blue-100 hover:bg-white/10">Sign out</button></div>
    </header>

    <aside className="fixed bottom-0 left-0 top-11 z-20 hidden w-48 overflow-y-auto border-r border-slate-200 bg-white md:block">
      <p className="px-4 pb-1 pt-4 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Study abroad portal</p>
      <PortalLinks />
      <div className="mx-3 my-2 border-t border-slate-100" />
      <p className="px-4 pb-1 pt-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Services</p>
      <nav className="space-y-1 px-2 pb-4">
        {[{ label: "Course search", href: "/dashboard/programs", icon: BookOpen }, { label: "Webinars & services", href: "/dashboard/services", icon: CalendarDays }, { label: "Accommodation", href: "/dashboard/services", icon: Home }].map((item) => { const Icon = item.icon; return <Link key={item.label} href={item.href} className="flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm text-slate-600 hover:bg-slate-100"><Icon className="size-4 shrink-0" /><span className="truncate">{item.label}</span></Link>; })}
      </nav>
    </aside>

    <div className="fixed inset-x-0 top-11 z-30 border-b border-slate-200 bg-white md:hidden"><PortalLinks mobile /></div>
    <main className="min-h-screen px-3 pb-8 pt-[108px] md:ml-48 md:px-5 md:pt-[60px] lg:px-7">
      <div className="mx-auto w-full max-w-[1600px]">{children}</div>
    </main>
    <OfflineIndicator />
  </div>;
}
