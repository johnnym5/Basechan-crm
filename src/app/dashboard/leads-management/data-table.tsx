"use client";

import { useState, useEffect } from "react";
import {
    ColumnDef,
    ColumnFiltersState,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getSortedRowModel,
    SortingState,
    Table as ReactTable,
    useReactTable,
} from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Search, Filter, Users, MoreHorizontal, Check } from "lucide-react";
import { Lead, statusColors } from "./columns";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";

// ── Status badge colours ───────────────────────────────────────────────────────
const statusConfig: Record<string, { label: string; className: string }> = {
    New:          { label: "New",          className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
    Contacted:    { label: "Contacted",    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300" },
    Qualified:    { label: "Qualified",    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
    Unqualified:  { label: "Unqualified",  className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" },
    Converted:    { label: "Converted",    className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300" },
};

const ALL_STATUSES = Object.keys(statusConfig);

function StatusBadge({ status }: { status: string }) {
    const cfg = statusConfig[status] ?? { label: status, className: "bg-gray-100 text-gray-600" };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cfg.className}`}>
            {cfg.label}
        </span>
    );
}

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    setTable: (table: ReactTable<TData>) => void;
    onStatusUpdate: (leadId: string, status: Lead["status"]) => void;
    onDelete: (lead: Lead) => void;
}

export function DataTable<TData extends Lead, TValue>({
    columns,
    data,
    setTable,
    onStatusUpdate,
    onDelete,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [globalFilter, setGlobalFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const openModal = useUIStore((s) => s.openModal);

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        globalFilterFn: (row, _columnId, filterValue) => {
            const lead = row.original as Lead;
            const q = filterValue.toLowerCase();
            return (
                lead.name?.toLowerCase().includes(q) ||
                lead.email?.toLowerCase().includes(q) ||
                lead.source?.toLowerCase().includes(q) ||
                (lead.country ?? "").toLowerCase().includes(q)
            );
        },
        state: { sorting, rowSelection, columnFilters, globalFilter },
    });

    useEffect(() => { setTable(table); }, [table, setTable]);

    // Apply status filter on top of tanstack filter
    const rows = table.getRowModel().rows.filter((row) => {
        if (!statusFilter) return true;
        return (row.original as Lead).status === statusFilter;
    });

    const allSelected = rows.length > 0 && rows.every((r) => r.getIsSelected());
    const someSelected = rows.some((r) => r.getIsSelected()) && !allSelected;

    const toggleSelectAll = () => {
        const val = !allSelected;
        rows.forEach((r) => r.toggleSelected(val));
    };

    return (
        <div className="space-y-4">
            {/* ── Toolbar ── */}
            <div className="flex items-center gap-3 flex-wrap">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Filter leads..."
                        value={globalFilter ?? ""}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        className="pl-9 h-11 rounded-full border-border/50 bg-background shadow-sm"
                    />
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="rounded-full h-11 gap-2 px-5 border-border/50 shadow-sm">
                            <Filter className="w-4 h-4" />
                            {statusFilter ?? "All Statuses"}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-2xl">
                        <DropdownMenuItem onClick={() => setStatusFilter(null)}>All Statuses</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {ALL_STATUSES.map((s) => (
                            <DropdownMenuItem key={s} onClick={() => setStatusFilter(s)}>
                                {statusConfig[s].label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                {table.getFilteredSelectedRowModel().rows.length > 0 && (
                    <Badge className="h-11 px-5 text-sm rounded-full bg-primary text-primary-foreground font-bold shadow-md">
                        {table.getFilteredSelectedRowModel().rows.length} selected
                    </Badge>
                )}
            </div>

            {/* ── Pill Grid ── */}
            <div className="space-y-0">

                {/* Header Pills */}
                <div className="grid grid-cols-[2rem_2.5fr_2fr_1.5fr_1fr_1fr_1fr_2.5rem] gap-3 items-center px-4 mb-3">
                    <div className="flex justify-center">
                        <Checkbox
                            checked={allSelected ? true : someSelected ? "indeterminate" : false}
                            onCheckedChange={toggleSelectAll}
                            aria-label="Select all"
                        />
                    </div>
                    {["Student", "Email", "Status", "Source", "Country", "Assigned To"].map((label) => (
                        <div
                            key={label}
                            className="bg-muted/60 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full px-4 py-2 text-center shadow-sm border border-border/30"
                        >
                            {label}
                        </div>
                    ))}
                    <div /> {/* Actions header */}
                </div>

                {/* Body */}
                {rows.length === 0 ? (
                    <div className="flex justify-center py-16">
                        <div className="bg-background border border-border/40 rounded-[2rem] shadow-lg p-10 flex flex-col items-center gap-4 max-w-sm w-full text-center">
                            <div className="w-16 h-16 rounded-full bg-muted/60 flex items-center justify-center">
                                <Users className="w-8 h-8 text-muted-foreground/40" />
                            </div>
                            <div>
                                <p className="font-bold text-foreground">No leads found</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {globalFilter || statusFilter
                                        ? "Try adjusting your search or filters."
                                        : "Create your first lead to get started."}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {rows.map((row) => {
                            const lead = row.original as Lead;
                            const isSelected = row.getIsSelected();
                            const initials = (lead.name || "?")
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase();
                            const refId = lead.referenceId || `LD-${lead.id.slice(0, 5).toUpperCase()}`;
                            const staffName = lead.assignedStaff?.name || lead.assignedAgentId || null;
                            const staffInitials = staffName
                                ? staffName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
                                : null;

                            return (
                                <div
                                    key={row.id}
                                    onClick={() => openModal("student-profile", { lead })}
                                    className={cn(
                                        "grid grid-cols-[2rem_2.5fr_2fr_1.5fr_1fr_1fr_1fr_2.5rem] gap-3 items-center",
                                        "p-3.5 rounded-[1.75rem] border transition-all duration-200 cursor-pointer group",
                                        isSelected
                                            ? "bg-primary/5 border-primary/30 shadow-md"
                                            : "bg-background border-border/30 shadow-sm hover:shadow-md hover:bg-muted/30 hover:border-border/60"
                                    )}
                                >
                                    {/* Checkbox */}
                                    <div className="flex justify-center" onClick={(e) => e.stopPropagation()}>
                                        <Checkbox
                                            checked={isSelected}
                                            onCheckedChange={(v) => row.toggleSelected(!!v)}
                                            aria-label="Select row"
                                        />
                                    </div>

                                    {/* Student name + ref ID */}
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-black text-[11px] flex items-center justify-center shrink-0">
                                            {initials}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-foreground truncate">{lead.name}</div>
                                            <div className="text-[10px] font-mono text-muted-foreground">#{refId}</div>
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="text-xs text-muted-foreground font-medium truncate">
                                        {lead.email || "—"}
                                    </div>

                                    {/* Status — click to change, stopPropagation */}
                                    <div onClick={(e) => e.stopPropagation()}>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <button className="w-full text-left">
                                                    <StatusBadge status={lead.status ?? "New"} />
                                                </button>
                                            </PopoverTrigger>
                                            <PopoverContent className="p-0 w-48 rounded-2xl" align="start">
                                                <Command>
                                                    <CommandList>
                                                        <CommandGroup>
                                                            {ALL_STATUSES.map((s) => (
                                                                <CommandItem
                                                                    key={s}
                                                                    onSelect={() => onStatusUpdate(lead.id, s as Lead["status"])}
                                                                    className="flex items-center gap-2"
                                                                >
                                                                    <Check className={cn("h-4 w-4", s === lead.status ? "opacity-100 text-primary" : "opacity-0")} />
                                                                    {s}
                                                                </CommandItem>
                                                            ))}
                                                        </CommandGroup>
                                                    </CommandList>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                    </div>

                                    {/* Source */}
                                    <div className="text-xs text-muted-foreground font-medium truncate">
                                        {lead.source || "—"}
                                    </div>

                                    {/* Country */}
                                    <div className="text-xs text-muted-foreground font-medium truncate">
                                        {lead.country || "—"}
                                    </div>

                                    {/* Assigned To */}
                                    <div className="flex items-center gap-2 min-w-0">
                                        {staffInitials ? (
                                            <>
                                                <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-black text-[10px] flex items-center justify-center shrink-0">
                                                    {staffInitials}
                                                </div>
                                                <span className="text-xs font-semibold text-foreground truncate max-w-[90px]">
                                                    {staffName}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground font-mono text-xs">—</span>
                                        )}
                                    </div>

                                    {/* Actions ⋯ */}
                                    <div className="flex justify-center" onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="rounded-2xl">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem onClick={() => openModal("student-profile", { lead })}>
                                                    View Profile
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={() => onDelete(lead)}
                                                >
                                                    Delete Lead
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Footer count */}
            {rows.length > 0 && (
                <p className="text-xs text-muted-foreground text-right">
                    Showing {rows.length} of {data.length} lead{data.length !== 1 ? "s" : ""}
                </p>
            )}
        </div>
    );
}