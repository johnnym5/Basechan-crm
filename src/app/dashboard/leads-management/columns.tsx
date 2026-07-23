"use client";

import { useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { ArrowUpDown, Check, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/useUIStore";
import { useSchemaStore, Field } from "@/store/useSchemaStore";

export type Lead = {
  id: string;
  referenceId?: string;
  name: string;
  email: string;
  phone?: string;
  country?: string;
  status: "New" | "Contacted" | "Qualified" | "Unqualified" | "Converted";
  source: string;
  assignedAgentId?: string;
  assignedStaff?: { id: string; name: string; avatar?: string } | null;
  [key: string]: any;
};

export const statusColors: Record<string, string> = {
  New: "border-transparent bg-blue-100 text-blue-800 hover:bg-blue-100/80 dark:bg-blue-900/20 dark:text-blue-400",
  Contacted: "border-transparent bg-yellow-100 text-yellow-800 hover:bg-yellow-100/80 dark:bg-yellow-900/20 dark:text-yellow-400",
  Qualified: "border-transparent bg-green-100 text-green-800 hover:bg-green-100/80 dark:bg-green-900/20 dark:text-green-400",
  Unqualified: "border-transparent bg-red-100 text-red-800 hover:bg-red-100/80 dark:bg-red-900/20 dark:text-red-400",
  Converted: "border-transparent bg-purple-100 text-purple-800 hover:bg-purple-100/80 dark:bg-purple-900/20 dark:text-purple-400",
};

/**
 * Custom React Hook for dynamically generating TanStack Table columns
 * based on active fields in useSchemaStore.
 */
export function useLeadColumns(
  onEdit: (lead: Lead) => void,
  onStatusUpdate: (leadId: string, status: Lead["status"]) => void,
  onDelete: (lead: Lead) => void
): ColumnDef<Lead>[] {
  const schemaFields = useSchemaStore((state) => state.fields);

  return useMemo(() => {
    // Filter active lead fields enabled for table view
    const leadFields = schemaFields.filter((f) => f.module === "lead" && f.isVisibleInTable);

    // 1. Prepend Circular Selection Checkbox Column
    const selectColumn: ColumnDef<Lead> = {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    };

    // Reference ID Column
    const referenceIdColumn: ColumnDef<Lead> = {
      id: "referenceId",
      header: "ID",
      cell: ({ row }) => {
        const refId = row.original.referenceId || `LD-${row.original.id.slice(0, 5).toUpperCase()}`;
        return (
          <Badge variant="secondary" className="font-mono text-xs font-bold rounded-lg px-2 py-0.5 bg-muted/60 text-muted-foreground border border-border/40">
            {refId}
          </Badge>
        );
      },
    };

    // Assigned Staff Column
    const assignedStaffColumn: ColumnDef<Lead> = {
      id: "assignedStaff",
      header: "Assigned To",
      cell: ({ row }) => {
        const staff = row.original.assignedStaff;
        const staffName = staff?.name || row.original.assignedAgentId || null;
        if (!staffName) return <span className="text-muted-foreground font-mono">—</span>;
        const initials = staffName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
        return (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-black text-[10px] flex items-center justify-center shrink-0">
              {initials}
            </div>
            <span className="text-xs font-semibold text-foreground truncate max-w-[120px]">
              {staffName}
            </span>
          </div>
        );
      },
    };

    // 2. Map Dynamic Columns from Schema Store
    const dynamicColumns: ColumnDef<Lead>[] = leadFields.map((field) => {
      const fieldKey = field.label.toLowerCase().replace(/\s+/g, "");

      // Custom Status cell renderer
      if (field.label === "Lead Status" || fieldKey === "leadstatus" || fieldKey === "status") {
        return {
          accessorKey: "status",
          header: "Status",
          cell: ({ row }) => {
            const status = (row.getValue("status") as Lead["status"]) || "New";
            const lead = row.original;

            return (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "font-bold uppercase text-[9px] h-auto py-0.5 px-2 border",
                      statusColors[status] || "bg-muted text-muted-foreground"
                    )}
                  >
                    {status}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0 w-48" align="start">
                  <Command>
                    <CommandInput placeholder="Change status..." />
                    <CommandList>
                      <CommandEmpty>No results found.</CommandEmpty>
                      <CommandGroup>
                        {["New", "Contacted", "Qualified", "Unqualified", "Converted"].map((s) => (
                          <CommandItem
                            key={s}
                            onSelect={() => onStatusUpdate(lead.id, s as Lead["status"])}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                s === status ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {s}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            );
          },
        };
      }

      // Name column with sorting
      if (field.label === "First Name" || field.label === "Name") {
        return {
          accessorKey: "name",
          header: ({ column }) => (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              {field.label}
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          ),
          cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
        };
      }

      // Standard dynamic column generator
      const accessor = (field.label.charAt(0).toLowerCase() + field.label.slice(1)).replace(/\s+/g, "");
      return {
        accessorKey: accessor,
        header: field.label,
        cell: ({ row }) => {
          const val = row.getValue(accessor);
          return <span>{val !== undefined && val !== null ? String(val) : "—"}</span>;
        },
      };
    });

    // 3. Append Actions Menu Column
    const actionsColumn: ColumnDef<Lead> = {
      id: "actions",
      cell: ({ row }) => {
        const lead = row.original;
        const { openModal } = useUIStore.getState();

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0 rounded-full">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => openModal("student-profile", { lead, onEdit })}>
                View Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(lead)}>
                Edit Lead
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
        );
      },
    };

    return [selectColumn, referenceIdColumn, ...dynamicColumns, assignedStaffColumn, actionsColumn];
  }, [schemaFields, onEdit, onStatusUpdate, onDelete]);
}

// Keep legacy getColumns export for backwards compatibility if needed
export const getColumns = (
  onEdit: (lead: Lead) => void,
  onStatusUpdate: (leadId: string, status: Lead["status"]) => void,
  onDelete: (lead: Lead) => void
): ColumnDef<Lead>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "status",
    header: "Status",
  },
  {
    accessorKey: "source",
    header: "Source",
  },
];