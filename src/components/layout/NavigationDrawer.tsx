"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BadgeInfo,
  FileText,
  HandCoins,
  Headphones,
  Inbox,
  Landmark,
  Menu,
  ShieldCheck,
  Target,
  UsersRound,
  X,
  Search,
  Sparkles,
  Compass,
  ListTodo,
  Receipt,
  Megaphone,
  Building2,
  ChevronDown,
  ChevronRight,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { FEATURE_TEMPLATES } from "@/lib/rbac";
import { cn } from "@/lib/utils";

interface DrawerLink {
  id: string;
  label: string;
  href?: string;
  icon: LucideIcon;
  featureId: string;
  auth?: string[];
  planned?: boolean;
  studentLabel?: string;
  agentLabel?: string;
  subLinks?: DrawerLink[];
}

interface DrawerGroup {
  title?: string;
  links: DrawerLink[];
}

const navigationGroups: DrawerGroup[] = [
  {
    links: [
      {
        id: "whats-new",
        label: "What's New",
        planned: true,
        icon: Sparkles,
        featureId: "overview",
      },
      {
        id: "dashboard-group",
        label: "Dashboard",
        icon: BadgeInfo,
        featureId: "overview",
        subLinks: [
          {
            id: "information",
            label: "Information Dashboard",
            href: "/dashboard",
            icon: BadgeInfo,
            featureId: "overview",
            studentLabel: "My Portal",
            agentLabel: "Agent Portal",
          },
          {
            id: "lead-dashboard",
            label: "Lead Reports",
            href: "/dashboard/reports/leads",
            icon: Target,
            featureId: "leads",
            auth: ["admin", "superadmin", "counselor", "agent", "operations"],
          },
          {
            id: "admissions-dashboard",
            label: "Applications",
            href: "/dashboard/applications",
            icon: UsersRound,
            featureId: "students",
            auth: ["admin", "superadmin", "counselor", "agent", "operations", "finance"],
            agentLabel: "My Students",
          },
          {
            id: "finance-dashboard",
            label: "Finance Dashboard",
            href: "/dashboard/finance",
            icon: Landmark,
            featureId: "finance",
            auth: ["admin", "superadmin", "finance"],
          },
          {
            id: "agent-dashboard",
            label: "Agent Dashboard",
            href: "/dashboard/commissions",
            icon: ShieldCheck,
            featureId: "commissions",
            auth: ["agent", "superadmin", "admin"],
          },
        ]
      },
      {
        id: "program-finder",
        label: "Program Finder",
        href: "/dashboard/programs",
        icon: Compass,
        featureId: "overview",
      },
      {
        id: "daily-tasks",
        label: "Daily Tasks",
        href: "/dashboard/tasks",
        icon: ListTodo,
        featureId: "tasks",
        auth: ["admin", "superadmin", "counselor", "operations", "finance"],
      },
      {
        id: "leads-management",
        label: "Leads",
        href: "/dashboard/leads",
        icon: Target,
        featureId: "leads",
        auth: ["admin", "superadmin", "counselor", "agent", "operations"],
      },
      {
        id: "counsellings",
        label: "Counsellings",
        href: "/dashboard/counsellings",
        icon: Inbox,
        featureId: "tasks",
      },
      {
        id: "admissions-management",
        label: "Admissions Management",
        href: "/dashboard/admissions-management",
        icon: FileText,
        featureId: "applications",
        auth: ["admin", "superadmin", "counselor", "operations", "finance", "student"],
        studentLabel: "My Applications",
      },
      {
        id: "invoice-management",
        label: "Invoice Management",
        href: "/dashboard/finance",
        icon: HandCoins,
        featureId: "finance",
        auth: ["admin", "superadmin", "finance"],
      },
      {
        id: "marketing",
        label: "Marketing",
        planned: true,
        icon: Megaphone,
        featureId: "overview",
        auth: ["admin", "superadmin"],
      },
      {
        id: "institution-hub",
        label: "Institution Hub",
        href: "/dashboard/institutions",
        icon: Building2,
        featureId: "overview",
        auth: ["admin", "superadmin", "operations"],
      },
      {
        id: "tickets-support",
        label: "Tickets",
        href: "/dashboard/services",
        icon: Headphones,
        featureId: "services",
        auth: ["admin", "superadmin", "operations", "counselor", "student"],
      },
      {
        id: "settings",
        label: "Admin Center",
        href: "/dashboard/settings",
        icon: Settings,
        featureId: "settings",
        auth: ["admin", "superadmin"],
      },
    ],
  },
];

export const MATERIAL_NAV_ITEMS = navigationGroups.flatMap((group) => group.links);

interface NavigationDrawerProps {
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

function useDrawerLinks() {
  const { profile, isStudent, isAgent } = useAuth();
  const resolvedRole = profile?.role || "student";
  const roleTemplate = FEATURE_TEMPLATES[resolvedRole] || FEATURE_TEMPLATES.student;

  const featureStatus = (featureId: string) => {
    if (profile?.features?.[featureId]) return profile.features[featureId];
    return roleTemplate[featureId] ?? "hidden";
  };

  const resolveLink = (link: DrawerLink): DrawerLink | null => {
    if (link.auth && !link.auth.includes(resolvedRole)) {
      if (resolvedRole !== "superadmin" && resolvedRole !== "admin") return null;
    }

    if (featureStatus(link.featureId) === "hidden") return null;

    let resolvedSubLinks = link.subLinks
      ?.map(resolveLink)
      .filter(Boolean) as DrawerLink[];

    return {
      ...link,
      label: isStudent && link.studentLabel ? link.studentLabel : isAgent && link.agentLabel ? link.agentLabel : link.label,
      subLinks: resolvedSubLinks && resolvedSubLinks.length > 0 ? resolvedSubLinks : undefined,
    };
  };

  return navigationGroups
    .map((group) => ({
      ...group,
      links: group.links.map(resolveLink).filter(Boolean) as DrawerLink[],
    }))
    .filter((group) => group.links.length > 0);
}

function isActiveLink(pathname: string, currentView: string | null, href?: string) {
  if (!href) return false;
  const [itemPath, itemQuery] = href.split("?");
  const itemView = itemQuery?.split("=")[1];

  if (itemView) return pathname === itemPath && currentView === itemView;
  if (itemPath === "/dashboard") return pathname === "/dashboard";
  if (itemPath === "/dashboard/finance") return pathname.startsWith(itemPath);
  return pathname.startsWith(itemPath) && currentView !== "leads";
}

function NavItem({ link, onNavigate, isHovered, pathname, currentView }: { link: DrawerLink; onNavigate?: () => void; isHovered: boolean; pathname: string; currentView: string | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const active = isActiveLink(pathname, currentView, link.href);
  const isGroup = !!link.subLinks;

  // If it's a group, check if any child is active to highlight parent lightly
  const hasActiveChild = isGroup && link.subLinks?.some(sub => isActiveLink(pathname, currentView, sub.href));

  const Icon = link.icon;

  if (link.planned) {
    return (
      <div aria-disabled="true" className="flex min-h-12 items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold text-muted-foreground/70">
        <Icon className="h-5 w-5 shrink-0" />
        <span className={cn("truncate transition-opacity duration-300", isHovered ? "opacity-100" : "opacity-0 w-0")}>{link.label}</span>
        {isHovered && <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium">Planned</span>}
      </div>
    );
  }

  if (isGroup) {
    return (
      <div className="space-y-1">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full flex min-h-12 items-center justify-between rounded-full px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap",
            hasActiveChild && !isOpen ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          )}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <Icon className={cn("h-5 w-5 shrink-0", (hasActiveChild && !isOpen) ? "text-primary" : "text-muted-foreground")} />
            <span className={cn("truncate transition-opacity duration-300", isHovered ? "opacity-100" : "opacity-0 w-0")}>{link.label}</span>
          </div>
          <div className={cn("transition-opacity duration-300", isHovered ? "opacity-100" : "opacity-0 hidden")}>
            {isOpen ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
          </div>
        </button>
        {isOpen && isHovered && (
          <div className="ml-4 pl-4 border-l-2 border-muted/50 space-y-1">
            {link.subLinks?.map(subLink => (
              <NavItem key={subLink.id} link={subLink} onNavigate={onNavigate} isHovered={isHovered} pathname={pathname} currentView={currentView} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={link.href!}
      onClick={onNavigate}
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap",
        active
          ? "bg-secondary text-secondary-foreground"
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      )}
    >
      <Icon className={cn("h-5 w-5 shrink-0", active ? "text-secondary-foreground" : "text-muted-foreground")} />
      <span className={cn("truncate transition-opacity duration-300", isHovered ? "opacity-100" : "opacity-0 w-0")}>{link.label}</span>
    </Link>
  );
}

function DrawerContent({ onNavigate, isHovered, searchQuery, setSearchQuery }: { onNavigate?: () => void, isHovered: boolean, searchQuery: string, setSearchQuery: (q: string) => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { profile, isStudent, isAgent } = useAuth();
  const groups = useDrawerLinks();
  const currentView = searchParams.get("view");

  const filterLinks = (links: DrawerLink[]): DrawerLink[] => {
    const query = searchQuery.toLowerCase();
    return links.map(link => {
      if (link.label.toLowerCase().includes(query)) return link;
      if (link.subLinks) {
        const filteredSubs = filterLinks(link.subLinks);
        if (filteredSubs.length > 0) return { ...link, subLinks: filteredSubs };
      }
      return null as any;
    }).filter(Boolean);
  };

  const filteredGroups = groups.map(group => ({
    ...group,
    links: filterLinks(group.links)
  })).filter(group => group.links.length > 0);

  return (
    <div className="flex h-full flex-col bg-card text-foreground overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-6 whitespace-nowrap">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[22px] bg-primary/10">
          <ShieldCheck className="h-6 w-6 text-primary" />
        </div>
        <div className={cn("min-w-0 transition-opacity duration-300", isHovered ? "opacity-100" : "opacity-0")}>
          <p className="truncate text-lg font-semibold tracking-tight text-foreground">
            Basechan CRM
          </p>
          <p className="text-xs font-medium text-muted-foreground">
            {isStudent ? "User Portal" : isAgent ? "Agent Portal" : "Staff Workspace"}
          </p>
        </div>
      </div>

      <div className={cn("px-4 pb-4 transition-all duration-300", isHovered ? "opacity-100 h-auto" : "opacity-0 h-0 overflow-hidden")}>
        <div className="flex items-center rounded-full bg-muted/50 px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menus..."
            className="h-6 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0 placeholder:text-muted-foreground text-foreground w-full"
          />
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-5 overflow-x-hidden scrollbar-none">
        {filteredGroups.map((group, i) => (
          <section key={i}>
            {group.title && (
              <p className={cn("mb-2 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-opacity duration-300 whitespace-nowrap", isHovered ? "opacity-100" : "opacity-0 hidden")}>
                {group.title}
              </p>
            )}
            <div className="space-y-1">
              {group.links.map((link) => (
                <NavItem key={link.id} link={link} onNavigate={onNavigate} isHovered={isHovered} pathname={pathname} currentView={currentView} />
              ))}
            </div>
          </section>
        ))}
      </nav>

      <Link
        href="/dashboard/profile"
        onClick={onNavigate}
        className="m-3 flex items-center gap-3 rounded-[28px] bg-muted/50 p-3 ring-1 ring-border whitespace-nowrap"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {(profile?.fullName || profile?.email || "US").slice(0, 2).toUpperCase()}
        </div>
        <div className={cn("min-w-0 transition-opacity duration-300", isHovered ? "opacity-100" : "opacity-0 w-0 hidden")}>
          <p className="truncate text-sm font-semibold text-foreground">
            {profile?.fullName || profile?.email || "User"}
          </p>
          <p className="text-xs capitalize text-muted-foreground">{profile?.role || "student"}</p>
        </div>
      </Link>
    </div>
  );
}

export function NavigationDrawer({ mobileOpen = false, onMobileOpenChange }: NavigationDrawerProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <>
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 hidden h-screen border-r border-border bg-card lg:block transition-all duration-300",
          isHovered ? "w-[304px] shadow-2xl" : "w-[88px]"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <DrawerContent onNavigate={() => onMobileOpenChange?.(false)} isHovered={isHovered} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-slate-950/30 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => onMobileOpenChange?.(false)}
      />
      <aside
        className={cn(
          "fixed left-0 top-0 z-[60] h-screen w-[304px] max-w-[86vw] border-r border-border bg-card transition-transform lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="absolute right-3 top-3 z-10">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onMobileOpenChange?.(false)}
            className="rounded-full"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <DrawerContent onNavigate={() => onMobileOpenChange?.(false)} isHovered={true} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      </aside>
    </>
  );
}

export function NavigationDrawerMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      className="rounded-full lg:hidden"
      aria-label="Open navigation drawer"
    >
      <Menu className="h-5 w-5" />
    </Button>
  );
}
