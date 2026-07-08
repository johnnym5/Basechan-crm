"use client";

import { useState, useMemo, useCallback } from "react";
import {
  ColumnDef,
  RowSelectionState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { AnimatePresence, motion } from "framer-motion";
import {
  MaterialPopUpCard,
  MaterialPopUpCardContent,
  MaterialPopUpCardHeader,
  MaterialPopUpCardTitle,
  MaterialPopUpCardDescription,
  MaterialPopUpCardBody,
  MaterialPopUpCardFooter,
} from "@/components/ui/material-pop-up-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  ArrowRightLeft,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Check,
  UserPlus,
} from "lucide-react";
import { Lead } from "@/lib/types";
import { useLeads } from "@/hooks/useLeads";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// ──────────── Stage colours ────────────
const STAGE_COLORS: Record<string, string> = {
  New: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Contacted: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  Qualified: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  Nurturing: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
  Converted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
};
const STAGES = ["New", "Contacted", "Qualified", "Nurturing", "Converted"] as const;
const BATCH_EDIT_FIELDS = [
  { value: "source", label: "Source" },
  { value: "country", label: "Country" },
  { value: "studyGoal", label: "Study Goal" },
  { value: "counselorName", label: "Assigned Staff" },
] as const;

// ──────────── Columns ────────────
function getColumns(): ColumnDef<Lead>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          className="rounded-md border-slate-300 dark:border-slate-600"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          className="rounded-md border-slate-300 dark:border-slate-600"
        />
      ),
      size: 40,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium text-slate-900 dark:text-slate-100">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-slate-500 dark:text-slate-400 text-sm">{row.original.email}</span>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => (
        <span className="text-slate-500 dark:text-slate-400 text-sm">{row.original.phone}</span>
      ),
    },
    {
      accessorKey: "country",
      header: "Country",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.country}</span>
      ),
    },
    {
      accessorKey: "source",
      header: "Source",
      cell: ({ row }) => (
        <Badge variant="outline" className="rounded-full text-[10px] font-medium">
          {row.original.source}
        </Badge>
      ),
    },
    {
      accessorKey: "stage",
      header: "Stage",
      cell: ({ row }) => (
        <Badge className={cn("rounded-full text-[10px] font-semibold border-0", STAGE_COLORS[row.original.stage] || "")}>
          {row.original.stage}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-slate-400">
          {new Date(row.original.createdAt).toLocaleDateString()}
        </span>
      ),
    },
  ];
}

// ──────────── Floating Batch Action Bar ────────────
interface FloatingBatchBarProps {
  count: number;
  onClear: () => void;
  onConvert: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function FloatingBatchActionBar({ count, onClear, onConvert, onEdit, onDelete }: FloatingBatchBarProps) {
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
        "flex items-center gap-3 px-5 py-3",
        "rounded-full",
        "bg-slate-900 dark:bg-slate-100",
        "shadow-[0_8px_32px_rgba(0,0,0,0.20)] dark:shadow-[0_8px_32px_rgba(255,255,255,0.10)]",
      )}
    >
      <Badge className="bg-primary text-primary-foreground rounded-full text-xs font-bold px-3 py-1">
        {count}
      </Badge>
      <span className="text-sm font-medium text-white dark:text-slate-900">selected</span>

      <div className="w-px h-5 bg-slate-700 dark:bg-slate-300 mx-1" />

      <Button
        size="sm"
        variant="ghost"
        onClick={onConvert}
        className="rounded-full gap-1.5 text-white dark:text-slate-900 hover:bg-white/10 dark:hover:bg-black/10"
      >
        <ArrowRightLeft className="h-4 w-4" />
        Convert
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={onEdit}
        className="rounded-full gap-1.5 text-white dark:text-slate-900 hover:bg-white/10 dark:hover:bg-black/10"
      >
        <Pencil className="h-4 w-4" />
        Edit
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={onDelete}
        className="rounded-full gap-1.5 text-red-400 dark:text-red-600 hover:bg-red-500/10"
      >
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>

      <div className="w-px h-5 bg-slate-700 dark:bg-slate-300 mx-1" />

      <Button
        size="icon"
        variant="ghost"
        onClick={onClear}
        className="rounded-full h-8 w-8 text-white dark:text-slate-900 hover:bg-white/10 dark:hover:bg-black/10"
      >
        <X className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}

// ──────────── Batch Convert Pop-Up ────────────
interface BatchConvertProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedLeads: Lead[];
  onConfirm: (targetStage: string) => Promise<void>;
}

function BatchConvertPopUp({ open, onOpenChange, selectedLeads, onConfirm }: BatchConvertProps) {
  const [targetStage, setTargetStage] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!targetStage) return;
    setLoading(true);
    try {
      await onConfirm(targetStage);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="sm">
        <MaterialPopUpCardHeader>
          <MaterialPopUpCardTitle>Batch Convert</MaterialPopUpCardTitle>
          <MaterialPopUpCardDescription>
            Move {selectedLeads.length} lead{selectedLeads.length !== 1 ? "s" : ""} to a new stage.
          </MaterialPopUpCardDescription>
        </MaterialPopUpCardHeader>

        <MaterialPopUpCardBody className="space-y-5">
          {/* Preview selected leads */}
          <div className="flex flex-wrap gap-2">
            {selectedLeads.slice(0, 5).map((lead) => (
              <Badge key={lead.id} variant="outline" className="rounded-full text-xs">
                {lead.name}
              </Badge>
            ))}
            {selectedLeads.length > 5 && (
              <Badge variant="outline" className="rounded-full text-xs">
                +{selectedLeads.length - 5} more
              </Badge>
            )}
          </div>

          {/* Target stage selection */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Target Stage</label>
            <div className="grid grid-cols-1 gap-2">
              {STAGES.map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setTargetStage(stage)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all border",
                    targetStage === stage
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-slate-50 dark:bg-slate-800 border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                  )}
                >
                  <div className={cn(
                    "h-3 w-3 rounded-full",
                    targetStage === stage ? "bg-primary" : "bg-slate-300 dark:bg-slate-600"
                  )} />
                  {stage}
                </button>
              ))}
            </div>
          </div>
        </MaterialPopUpCardBody>

        <MaterialPopUpCardFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            disabled={!targetStage || loading}
            onClick={handleConfirm}
            className="rounded-full gap-2 px-6 bg-primary text-primary-foreground"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {loading ? "Converting…" : "Convert All"}
          </Button>
        </MaterialPopUpCardFooter>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}

// ──────────── Batch Edit Pop-Up ────────────
interface BatchEditProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedLeads: Lead[];
  onConfirm: (field: string, value: string) => Promise<void>;
}

function BatchEditPopUp({ open, onOpenChange, selectedLeads, onConfirm }: BatchEditProps) {
  const [field, setField] = useState<string>("");
  const [value, setValue] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!field || !value) return;
    setLoading(true);
    try {
      await onConfirm(field, value);
      onOpenChange(false);
      setField("");
      setValue("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="sm">
        <MaterialPopUpCardHeader>
          <MaterialPopUpCardTitle>Batch Edit</MaterialPopUpCardTitle>
          <MaterialPopUpCardDescription>
            Apply a uniform change to {selectedLeads.length} lead{selectedLeads.length !== 1 ? "s" : ""}.
          </MaterialPopUpCardDescription>
        </MaterialPopUpCardHeader>

        <MaterialPopUpCardBody className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Field to update</label>
            <Select value={field} onValueChange={setField}>
              <SelectTrigger className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                <SelectValue placeholder="Select field…" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                {BATCH_EDIT_FIELDS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {field && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">New value</label>
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={`Enter new ${BATCH_EDIT_FIELDS.find(f2 => f2.value === field)?.label ?? "value"}…`}
                className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </motion.div>
          )}
        </MaterialPopUpCardBody>

        <MaterialPopUpCardFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            disabled={!field || !value || loading}
            onClick={handleConfirm}
            className="rounded-full gap-2 px-6 bg-primary text-primary-foreground"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pencil className="h-4 w-4" />}
            {loading ? "Applying…" : "Apply to All"}
          </Button>
        </MaterialPopUpCardFooter>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}

// ══════════════════════════════════════════════════
// Main LeadsModule
// ══════════════════════════════════════════════════
export function LeadsModule() {
  const { leads, updateLead, deleteLead } = useLeads();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [batchConvertOpen, setBatchConvertOpen] = useState(false);
  const [batchEditOpen, setBatchEditOpen] = useState(false);

  const columns = useMemo(() => getColumns(), []);

  const filteredLeads = useMemo(() => {
    if (!search) return leads;
    const q = search.toLowerCase();
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.country.toLowerCase().includes(q)
    );
  }, [leads, search]);

  const table = useReactTable({
    data: filteredLeads,
    columns,
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => row.id,
    initialState: { pagination: { pageSize: 15 } },
  });

  const selectedLeads = useMemo(
    () =>
      Object.keys(rowSelection)
        .filter((k) => rowSelection[k])
        .map((id) => leads.find((l) => l.id === id))
        .filter(Boolean) as Lead[],
    [rowSelection, leads]
  );

  const clearSelection = useCallback(() => setRowSelection({}), []);

  // ── Batch Convert Handler ──
  const handleBatchConvert = async (targetStage: string) => {
    for (const lead of selectedLeads) {
      await updateLead(lead.id, { stage: targetStage as Lead["stage"] });
    }
    toast({
      title: "Leads Converted",
      description: `${selectedLeads.length} lead(s) moved to "${targetStage}".`,
    });
    clearSelection();
  };

  // ── Batch Edit Handler ──
  const handleBatchEdit = async (field: string, value: string) => {
    for (const lead of selectedLeads) {
      await updateLead(lead.id, { [field]: value });
    }
    toast({
      title: "Leads Updated",
      description: `${selectedLeads.length} lead(s) updated.`,
    });
    clearSelection();
  };

  // ── Batch Delete Handler ──
  const handleBatchDelete = async () => {
    for (const lead of selectedLeads) {
      await deleteLead(lead.id);
    }
    toast({
      title: "Leads Deleted",
      description: `${selectedLeads.length} lead(s) removed.`,
    });
    clearSelection();
  };

  return (
    <div className="space-y-4">
      {/* ─── Search Bar ─── */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads…"
            className="pl-10 rounded-full h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
          />
        </div>
      </div>

      {/* ─── Table Container ─── */}
      <div className="rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/40">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-slate-100 dark:border-slate-800">
              {table.getHeaderGroups().map((hg) =>
                hg.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="text-[10px] uppercase tracking-widest font-semibold text-slate-400 dark:text-slate-500 bg-slate-50/60 dark:bg-slate-800/40 h-10 first:rounded-tl-3xl last:rounded-tr-3xl"
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center text-sm text-slate-400"
                >
                  No leads found.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className={cn(
                    "border-b border-slate-100/60 dark:border-slate-800/40 transition-colors",
                    row.getIsSelected()
                      ? "bg-primary/5 dark:bg-primary/10"
                      : "hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs text-slate-400">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="h-8 w-8 rounded-full"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="h-8 w-8 rounded-full"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ─── Floating Batch Action Bar ─── */}
      <AnimatePresence>
        {selectedLeads.length > 0 && (
          <FloatingBatchActionBar
            count={selectedLeads.length}
            onClear={clearSelection}
            onConvert={() => setBatchConvertOpen(true)}
            onEdit={() => setBatchEditOpen(true)}
            onDelete={handleBatchDelete}
          />
        )}
      </AnimatePresence>

      {/* ─── Batch Convert Pop-Up ─── */}
      <BatchConvertPopUp
        open={batchConvertOpen}
        onOpenChange={setBatchConvertOpen}
        selectedLeads={selectedLeads}
        onConfirm={handleBatchConvert}
      />

      {/* ─── Batch Edit Pop-Up ─── */}
      <BatchEditPopUp
        open={batchEditOpen}
        onOpenChange={setBatchEditOpen}
        selectedLeads={selectedLeads}
        onConfirm={handleBatchEdit}
      />
    </div>
  );
}
