"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Zap,
  Link2,
  UserPlus,
  PhoneCall,
  CheckSquare,
  Ticket,
  CreditCard,
  Search,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUIStore } from "@/store/useUIStore";
import { useStudents } from "@/hooks/useStudents";
import Link from "next/link";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface ActionItem {
  label: string;
  icon: React.ElementType;
  iconColor: string;
  description: string;
  onClick: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
// NOTE: copyApplicationLink is defined inside the component so it can access
// the `toast` function returned by `useToast` (a hook — can't be called outside
// a React component).

// ─────────────────────────────────────────────────────────────────────────────
// MenuItem sub-component
// ─────────────────────────────────────────────────────────────────────────────
function ActionMenuItem({
  item,
  onClose,
}: {
  item: ActionItem;
  onClose: () => void;
}) {
  const Icon = item.icon;
  return (
    <DropdownMenuItem
      onClick={() => {
        onClose();
        item.onClick();
      }}
      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer text-sm font-medium transition-colors hover:bg-muted/60 focus:bg-muted/60 group"
    >
      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-muted/60 group-hover:bg-background transition-colors shrink-0">
        <Icon className={`w-4 h-4 ${item.iconColor}`} />
      </span>
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-foreground text-[13px] leading-tight">
          {item.label}
        </span>
        <span className="text-[11px] text-muted-foreground font-normal leading-tight truncate">
          {item.description}
        </span>
      </div>
    </DropdownMenuItem>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────
export function GlobalActionsMenu() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { students } = useStudents();
  const { toast } = useToast();

  async function copyApplicationLink() {
    try {
      const url = `${window.location.origin}/apply`;
      await navigator.clipboard.writeText(url);
      toast({
        title: "Application link copied!",
        description: url,
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Could not copy link",
        description: "Please copy it manually from the address bar.",
      });
    }
  }

  const filteredStudents =
    searchQuery.length > 1
      ? students
          .filter(
            (s) =>
              s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              s.email.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 5)
      : [];

  // ── Action Groups ────────────────────────────────────────────────────────
  const intakeActions: ActionItem[] = [
    {
      label: "Share Application Link",
      icon: Link2,
      iconColor: "text-sky-500",
      description: "Copy public apply URL to clipboard",
      onClick: copyApplicationLink,
    },
    {
      label: "Quick Add Lead",
      icon: UserPlus,
      iconColor: "text-emerald-500",
      description: "Create a new lead record instantly",
      onClick: () =>
        useUIStore.getState().openModal("add-lead"),
    },
  ];

  const communicationActions: ActionItem[] = [
    {
      label: "Log Interaction",
      icon: PhoneCall,
      iconColor: "text-violet-500",
      description: "Record a call, email, or meeting",
      onClick: () =>
        useUIStore.getState().openModal("log-interaction"),
    },
    {
      label: "Assign Task",
      icon: CheckSquare,
      iconColor: "text-amber-500",
      description: "Create & assign a task to a team member",
      onClick: () =>
        useUIStore.getState().openModal("assign-task"),
    },
  ];

  const financeActions: ActionItem[] = [
    {
      label: "Generate Voucher",
      icon: Ticket,
      iconColor: "text-rose-500",
      description: "Issue a payment or discount voucher",
      onClick: () =>
        useUIStore.getState().openModal("generate-voucher"),
    },
    {
      label: "Create Payment Link",
      icon: CreditCard,
      iconColor: "text-blue-500",
      description: "Generate a shareable payment URL",
      onClick: () =>
        useUIStore.getState().openModal("create-payment-link"),
    },
  ];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      {/* ── Trigger ── */}
      <DropdownMenuTrigger asChild>
        <Button
          className="rounded-full flex items-center gap-1.5 md:gap-2 px-3 md:px-5 h-9 md:h-11 font-black uppercase text-[10px] tracking-wider shadow-lg shadow-primary/20 bg-primary text-on-primary"
          aria-label="Global actions menu"
        >
          <Zap className="w-3.5 h-3.5 md:w-4 md:h-4" />
          <span>Actions</span>
        </Button>
      </DropdownMenuTrigger>

      {/* ── Content ── */}
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-72 p-2 rounded-2xl shadow-2xl border-muted bg-popover"
      >
        {/* ── Live Database Search ── */}
        <div className="p-1 mb-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search database..."
              className="pl-9 h-9 bg-muted/60 border-none rounded-xl text-xs font-medium w-full focus-visible:ring-1 focus-visible:ring-primary"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            />
          </div>

          {/* Instant Results */}
          {searchQuery.length > 0 && (
            <div className="mt-2 max-h-48 overflow-y-auto scrollbar-thin rounded-xl bg-muted/30 p-1 border border-border/40 space-y-1">
              {filteredStudents.length === 0 ? (
                <p className="text-[11px] text-muted-foreground p-2 text-center">
                  No matching records found
                </p>
              ) : (
                filteredStudents.map((student) => (
                  <Link
                    key={student.id}
                    href={`/dashboard/leads-management/profile/?id=${student.id}`}
                    className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/80 transition-colors text-xs font-medium"
                    onClick={() => {
                      setSearchQuery("");
                      setOpen(false);
                    }}
                  >
                    <User className="w-3.5 h-3.5 text-primary shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-foreground truncate">
                        {student.name}
                      </p>
                      <p className="text-[9px] text-muted-foreground uppercase font-bold">
                        {student.status}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        <DropdownMenuSeparator />

        {/* ── Group 1: Intake & Sharing ── */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-2 py-1.5">
            Intake &amp; Sharing
          </DropdownMenuLabel>
          {intakeActions.map((action) => (
            <ActionMenuItem
              key={action.label}
              item={action}
              onClose={() => setOpen(false)}
            />
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* ── Group 2: Communication & Tracking ── */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-2 py-1.5">
            Communication
          </DropdownMenuLabel>
          {communicationActions.map((action) => (
            <ActionMenuItem
              key={action.label}
              item={action}
              onClose={() => setOpen(false)}
            />
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* ── Group 3: Finance ── */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-2 py-1.5">
            Finance
          </DropdownMenuLabel>
          {financeActions.map((action) => (
            <ActionMenuItem
              key={action.label}
              item={action}
              onClose={() => setOpen(false)}
            />
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
