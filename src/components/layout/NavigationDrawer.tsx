"use client";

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
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { FEATURE_TEMPLATES } from "@/lib/rbac";
import { cn } from "@/lib/utils";

interface DrawerLink {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  featureId: string;
  auth?: string[];
  studentLabel?: string;
  agentLabel?: string;
}

interface DrawerGroup {
  title: string;
  links: DrawerLink[];
}

const navigationGroups: DrawerGroup[] = [
  {
    title: "Main Role & Dashboards",
    links: [
      {
        id: "information",
        label: "Information",
        href: "/dashboard",
        icon: BadgeInfo,
        featureId: "overview",
        studentLabel: "My Portal",
        agentLabel: "Agent Portal",
      },
      {
        id: "super-admin-agent",
        label: "Super Admin",
        href: "/dashboard/settings",
        icon: ShieldCheck,
        featureId: "settings",
        auth: ["admin", "superadmin", "agent", "sub-agent"],
        agentLabel: "Agent",
      },
      {
        id: "lead",
        label: "Lead",
        href: "/dashboard/leads",
        icon: Target,
        featureId: "leads",
        auth: ["admin", "superadmin", "counselor", "agent", "operations"],
      },
      {
        id: "admissions",
        label: "Admissions",
        href: "/dashboard/students",
        icon: UsersRound,
        featureId: "students",
        auth: ["admin", "superadmin", "counselor", "agent", "operations", "finance"],
        agentLabel: "My Students",
      },
      {
        id: "finance",
        label: "Finance",
        href: "/dashboard/finance",
        icon: Landmark,
        featureId: "finance",
        auth: ["admin", "superadmin", "finance"],
      },
    ],
  },
  {
    title: "Operational Workflows",
    links: [
      {
        id: "counsellings",
        label: "Counsellings",
        href: "/dashboard/tasks",
        icon: Inbox,
        featureId: "tasks",
        auth: ["admin", "superadmin", "counselor", "operations", "finance"],
      },
      {
        id: "application-management",
        label: "Application Management",
        href: "/dashboard/applications",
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
        id: "tickets-support",
        label: "Tickets / Support",
        href: "/dashboard/services",
        icon: Headphones,
        featureId: "services",
        auth: ["admin", "superadmin", "operations", "counselor", "student"],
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

    if (link.id === "super-admin-agent" && isAgent) {
      return {
        ...link,
        label: link.agentLabel || "Agent",
        href: "/dashboard/commissions",
        featureId: "commissions",
      };
    }

    return {
      ...link,
      label: isStudent && link.studentLabel ? link.studentLabel : isAgent && link.agentLabel ? link.agentLabel : link.label,
    };
  };

  return navigationGroups
    .map((group) => ({
      ...group,
      links: group.links.map(resolveLink).filter(Boolean) as DrawerLink[],
    }))
    .filter((group) => group.links.length > 0);
}

function isActiveLink(pathname: string, currentView: string | null, href: string) {
  const [itemPath, itemQuery] = href.split("?");
  const itemView = itemQuery?.split("=")[1];

  if (itemView) return pathname === itemPath && currentView === itemView;
  if (itemPath === "/dashboard") return pathname === "/dashboard";
  if (itemPath === "/dashboard/finance") return pathname.startsWith(itemPath);
  return pathname.startsWith(itemPath) && currentView !== "leads";
}

function DrawerContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { profile, isStudent, isAgent } = useAuth();
  const groups = useDrawerLinks();
  const logoData = PlaceHolderImages.find((img) => img.id === "app-logo");
  const currentView = searchParams.get("view");

  return (
    <div className="flex h-full flex-col bg-[#FFFBFE] text-slate-800">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-[22px] bg-[#EADDFF]">
          {logoData ? (
            <Image
              src={logoData.imageUrl}
              alt="Basechan CRM"
              width={38}
              height={38}
              className="object-contain"
              data-ai-hint={logoData.imageHint}
            />
          ) : (
            <ShieldCheck className="h-6 w-6 text-[#4F378B]" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold tracking-tight text-slate-950">
            Basechan CRM
          </p>
          <p className="text-xs font-medium text-slate-500">
            {isStudent ? "User Portal" : isAgent ? "Agent Portal" : "Staff Workspace"}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-5">
        {groups.map((group) => (
          <section key={group.title}>
            <p className="mb-2 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.links.map((link) => {
                const Icon = link.icon;
                const active = isActiveLink(pathname, currentView, link.href);

                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition-colors",
                      active
                        ? "bg-[#EADDFF] text-[#21005D]"
                        : "text-slate-700 hover:bg-[#F7F2FA] hover:text-slate-950"
                    )}
                  >
                    <Icon className={cn("h-5 w-5 shrink-0", active ? "text-[#4F378B]" : "text-slate-500")} />
                    <span className="truncate">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <Link
        href="/dashboard/profile"
        onClick={onNavigate}
        className="m-3 flex items-center gap-3 rounded-[28px] bg-[#F7F2FA] p-3 ring-1 ring-[#E7E0EC]"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#4F378B] text-sm font-semibold text-white">
          {(profile?.fullName || profile?.email || "US").slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-950">
            {profile?.fullName || profile?.email || "User"}
          </p>
          <p className="text-xs capitalize text-slate-500">{profile?.role || "student"}</p>
        </div>
      </Link>
    </div>
  );
}

export function NavigationDrawer({ mobileOpen = false, onMobileOpenChange }: NavigationDrawerProps) {
  return (
    <>
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[304px] border-r border-[#E7E0EC] bg-[#FFFBFE] lg:block">
        <DrawerContent />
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
          "fixed left-0 top-0 z-[60] h-screen w-[304px] max-w-[86vw] border-r border-[#E7E0EC] bg-[#FFFBFE] transition-transform lg:hidden",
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
        <DrawerContent onNavigate={() => onMobileOpenChange?.(false)} />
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
