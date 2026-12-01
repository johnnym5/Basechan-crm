"use client";

import { useState, useEffect, useMemo } from "react";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  UserPlus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Shield,
  Users,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AddStaffDialog } from "./AddStaffDialog";
import { EditStaffDialog } from "./EditStaffDialog";
import { cn } from "@/lib/utils";
import { StudentAccountLinkRequestsPanel } from "./StudentAccountLinkRequestsPanel";
import { useAuth } from "@/context/AuthContext";

// ─── Role Config ──────────────────────────────────────────────────────────────

const roleConfig: Record<string, { label: string; className: string }> = {
  admin:      { label: "Admin",       className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300" },
  counselor:  { label: "Counselor",   className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  finance:    { label: "Finance",     className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
  operations: { label: "Operations",  className: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300" },
  agent:      { label: "Agent",       className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  "sub-agent":{ label: "Sub-Agent",   className: "bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300" },
  student:    { label: "Student",     className: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300" },
  staff:      { label: "Staff",       className: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300" },
};

function RoleBadge({ role }: { role: string }) {
  const cfg = roleConfig[role] ?? { label: role, className: "bg-slate-100 text-slate-600" };
  return (
    <span className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold", cfg.className)}>
      <Shield className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserManagementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function UserManagementModal({ open, onOpenChange }: UserManagementModalProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [showLinkRequests, setShowLinkRequests] = useState(false);
  const { toast } = useToast();
  const { trustedIdentity } = useAuth();

  // ── Realtime listener ────────────────────────────────────────────────────
  useEffect(() => {
    if (!open || !trustedIdentity) return;

    setIsLoading(true);
    const q = query(collection(db, "users"), where("agencyId", "==", trustedIdentity.agencyId));

    const unsub = onSnapshot(
      q,
      (snap) => {
        setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
        setIsLoading(false);
      },
      (err) => {
        console.error("[UserManagement] Firestore error:", err);
        setIsLoading(false);
      }
    );

    return () => unsub();
  }, [open, trustedIdentity]);

  // ── Filtered list ────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !search ||
        (u.name ?? u.fullName ?? "").toLowerCase().includes(q) ||
        (u.username ?? "").toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q);
      const matchesRole   = roleFilter   === "all" || u.role === roleFilter;
      const matchesStatus = statusFilter === "all" ||
        (statusFilter === "active"   &&  (u.isActive ?? u.status === "Active")) ||
        (statusFilter === "disabled" && !(u.isActive ?? u.status === "Active"));
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  // ── Stats ────────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:    users.length,
    active:   users.filter((u) => u.isActive ?? u.status === "Active").length,
    admins:   users.filter((u) => u.role === "admin").length,
    agents:   users.filter((u) => ["agent", "sub-agent"].includes(u.role)).length,
  }), [users]);

  // ── Actions ──────────────────────────────────────────────────────────────
  const handleToggleStatus = async (user: any) => {
    const current = user.isActive ?? user.status === "Active";
    try {
      await updateDoc(doc(db, "users", user.id), {
        isActive: !current,
        status: !current ? "Active" : "Disabled",
        updatedAt: Date.now(),
      });
      toast({
        title: `Account ${!current ? "Enabled" : "Disabled"}`,
        description: `${user.name ?? user.fullName}'s access has been ${!current ? "restored" : "suspended"}.`,
      });
    } catch {
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update account status." });
    }
  };

  const handleDelete = async (user: any) => {
    try {
      await deleteDoc(doc(db, "users", user.id));
      toast({ title: "Account Removed", description: `${user.name ?? user.fullName} has been removed from the registry.` });
    } catch {
      toast({ variant: "destructive", title: "Delete Failed", description: "Could not remove this account." });
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 gap-0 overflow-hidden rounded-[28px]">
          {/* Header */}
          <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-[18px] bg-[#E8DEFF] text-[#5B47A5]">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-semibold">Users & Agents</DialogTitle>
                  <DialogDescription className="text-sm">
                    Manage system access, agent profiles, roles, and active statuses.
                  </DialogDescription>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button variant={showLinkRequests ? "secondary" : "outline"} onClick={() => setShowLinkRequests((value) => !value)} className="rounded-full gap-2">
                  <ShieldCheck className="h-4 w-4" />{showLinkRequests ? "Users" : "Student link requests"}
                </Button>
                {!showLinkRequests && <Button onClick={() => setIsAddOpen(true)} className="rounded-full gap-2 bg-[#5B47A5] text-white hover:bg-[#4a3894]">
                  <UserPlus className="h-4 w-4" />Add User
                </Button>}
              </div>
            </div>

            {/* Stats Row */}
            <div className="mt-4 grid grid-cols-4 gap-3">
              {[
                { label: "Total Users",    value: stats.total,   color: "bg-slate-100 text-slate-700" },
                { label: "Active",         value: stats.active,  color: "bg-green-100 text-green-700" },
                { label: "Admins",         value: stats.admins,  color: "bg-purple-100 text-purple-700" },
                { label: "Agents",         value: stats.agents,  color: "bg-blue-100 text-blue-700" },
              ].map((s) => (
                <div key={s.label} className={cn("rounded-2xl px-4 py-3", s.color)}>
                  <p className="text-xs font-medium opacity-70">{s.label}</p>
                  <p className="text-2xl font-black">{s.value}</p>
                </div>
              ))}
            </div>

            {/* Search & Filter Bar */}
            <div className="mt-4 flex gap-2 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search by name, username, or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-10 rounded-xl border-slate-200"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#5B47A5]"
              >
                <option value="all">All Roles</option>
                {Object.entries(roleConfig).map(([val, cfg]) => (
                  <option key={val} value={val}>{cfg.label}</option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#5B47A5]"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
          </DialogHeader>

          {/* Table */}
          <div className="flex-1 overflow-y-auto">
            {showLinkRequests ? <StudentAccountLinkRequestsPanel /> : <>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="text-sm">Loading users from registry…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
                <Users className="h-12 w-12 opacity-20" />
                <p className="font-semibold text-slate-600">No users found</p>
                <p className="text-sm text-center max-w-xs">
                  {search || roleFilter !== "all" || statusFilter !== "all"
                    ? "Try adjusting your search or filters."
                    : "Click \"Add User\" to register the first account."}
                </p>
                {!search && roleFilter === "all" && statusFilter === "all" && (
                  <Button
                    onClick={() => setIsAddOpen(true)}
                    variant="outline"
                    className="rounded-full mt-1 gap-2"
                  >
                    <UserPlus className="h-4 w-4" /> Add User
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/70">
                    <TableHead className="pl-6">User</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Organisation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((user) => {
                    const isActive = user.isActive ?? user.status === "Active";
                    const displayName = user.name ?? user.fullName ?? "—";
                    return (
                      <TableRow key={user.id} className="hover:bg-slate-50/60">
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-[#E8DEFF] text-[#5B47A5] flex items-center justify-center text-sm font-bold shrink-0">
                              {displayName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-slate-900">{displayName}</p>
                              <p className="text-xs text-slate-500">{user.email ?? "—"}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 font-mono">
                          @{user.username ?? "—"}
                        </TableCell>
                        <TableCell>
                          <RoleBadge role={user.role ?? "staff"} />
                        </TableCell>
                        <TableCell className="text-sm text-slate-500">
                          {user.organisationName ?? "—"}
                        </TableCell>
                        <TableCell>
                          <span className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold",
                            isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          )}>
                            {isActive
                              ? <><ShieldCheck className="w-3 h-3" /> Active</>
                              : <><ShieldAlert className="w-3 h-3" /> Disabled</>
                            }
                          </span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuLabel className="text-xs text-muted-foreground">Account Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => setEditingUser(user)}>
                                <Pencil className="mr-2 h-4 w-4" /> Edit Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleToggleStatus(user)}>
                                {isActive
                                  ? <><ToggleLeft className="mr-2 h-4 w-4" /> Disable Account</>
                                  : <><ToggleRight className="mr-2 h-4 w-4" /> Enable Account</>
                                }
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => handleDelete(user)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Remove Account
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
            </>}
          </div>

          {/* Footer */}
          {!showLinkRequests && !isLoading && filtered.length > 0 && (
            <div className="px-6 py-3 border-t shrink-0 flex justify-between items-center">
              <p className="text-xs text-slate-500">
                Showing {filtered.length} of {users.length} user{users.length !== 1 ? "s" : ""}
              </p>
              <Button variant="ghost" size="sm" className="gap-2 text-xs rounded-full">
                <RefreshCw className="h-3 w-3" /> Refresh
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Sub-dialogs */}
      <AddStaffDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        onRefresh={() => {}}
      />
      {editingUser && (
        <EditStaffDialog
          user={editingUser}
          open={!!editingUser}
          onOpenChange={(v) => { if (!v) setEditingUser(null); }}
        />
      )}
    </>
  );
}
