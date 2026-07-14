"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ColumnDef,
  RowSelectionState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Edit, RefreshCw, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface TabDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  getRowId?: (row: TData, index: number) => string;
  selectionMode?: "single" | "multiple";
  title?: string;
  emptyMessage?: string;
  onBatchDelete?: (rows: TData[]) => void | Promise<void>;
  onBatchEdit?: (selectedRowIds: string[]) => void;
  onBatchConvert?: (selectedRowIds: string[]) => void;
  onRowClick?: (row: TData) => void;
}

interface BatchActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onConfirmDelete: () => void;
  onBatchEdit: () => void;
  onBatchConvert?: () => void;
}

function BatchActionBar({
  selectedCount,
  onClearSelection,
  onConfirmDelete,
  onBatchEdit,
  onBatchConvert,
}: BatchActionBarProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Badge className="bg-blue-50 text-[10px] font-bold uppercase tracking-wider text-blue-700 hover:bg-blue-50">
            {selectedCount} {selectedCount === 1 ? "item" : "items"} selected
          </Badge>
          <span className="text-xs font-medium text-slate-500">
            Batch actions apply to selected rows only.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onBatchEdit}
            className="h-9 gap-2 rounded-full text-xs font-semibold"
          >
            <Edit className="h-4 w-4" />
            Batch Edit
          </Button>
          {onBatchConvert && (
            <Button
              type="button"
              variant="outline"
              onClick={onBatchConvert}
              className="h-9 gap-2 rounded-full text-xs font-semibold border-green-200 text-green-700 hover:bg-green-50"
            >
              <RefreshCw className="h-4 w-4" />
              Batch Convert
            </Button>
          )}
          <Button
            type="button"
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
            className="h-9 gap-2 rounded-full text-xs font-semibold"
          >
            <Trash2 className="h-4 w-4" />
            Batch Delete
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onClearSelection}
            className="h-9 gap-2 rounded-full text-xs font-semibold text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        </div>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="rounded-3xl border-none bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete selected rows?</AlertDialogTitle>
            <AlertDialogDescription>
              This mock action will delete {selectedCount} selected{" "}
              {selectedCount === 1 ? "row" : "rows"} from this table view.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onConfirmDelete();
                setDeleteOpen(false);
              }}
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Rows
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function TabDataTable<TData, TValue>({
  columns,
  data,
  getRowId,
  selectionMode = "multiple",
  title,
  emptyMessage = "No rows found.",
  onBatchDelete,
  onBatchEdit,
  onBatchConvert,
  onRowClick,
}: TabDataTableProps<TData, TValue>) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [tableData, setTableData] = useState(data);

  useEffect(() => {
    setTableData(data);
    setRowSelection({});
  }, [data]);

  const selectedCount = Object.keys(rowSelection).length;

  const selectionColumn = useMemo<ColumnDef<TData>>(
    () => ({
      id: "select",
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        selectionMode === "multiple" ? (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all rows"
            className="rounded-[4px] border-slate-300"
          />
        ) : null
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="rounded-[4px] border-slate-300"
        />
      ),
    }),
    [selectionMode]
  );

  const tableColumns = useMemo(
    () => [selectionColumn, ...columns] as ColumnDef<TData, unknown>[],
    [columns, selectionColumn]
  );

  const table = useReactTable({
    data: tableData,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getRowId,
    enableRowSelection: true,
    enableMultiRowSelection: selectionMode === "multiple",
    onRowSelectionChange: setRowSelection,
    state: {
      rowSelection,
    },
  });

  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
  const selectedRowIds = table.getSelectedRowModel().rows.map((row) => row.id);

  const handleBatchDelete = async () => {
    await onBatchDelete?.(selectedRows);

    const selectedIds = new Set(table.getSelectedRowModel().rows.map((row) => row.id));
    setTableData((current) =>
      current.filter((row, index) => {
        const rowId = getRowId?.(row, index) ?? index.toString();
        return !selectedIds.has(rowId);
      })
    );
    table.resetRowSelection();
  };

  const handleBatchEdit = () => {
    onBatchEdit?.(selectedRowIds);
  };

  const handleBatchConvert = onBatchConvert
    ? () => onBatchConvert(selectedRowIds)
    : undefined;

  return (
    <div className="rounded-2xl bg-card overflow-hidden">
      {(title || selectedCount > 0) && (
        <div className="border-b border-border/40 p-4">
          {title && (
            <div className={cn(selectedCount > 0 && "mb-4")}>
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            </div>
          )}

          {selectedCount > 0 && (
            <BatchActionBar
              selectedCount={selectedCount}
              onClearSelection={() => table.resetRowSelection()}
              onConfirmDelete={handleBatchDelete}
              onBatchEdit={handleBatchEdit}
              onBatchConvert={handleBatchConvert}
            />
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <Table className="min-w-[760px]">
          <TableHeader className="bg-primary/5">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-primary/5 border-b border-border/40">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      "h-11 whitespace-nowrap px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500",
                      header.column.id === "select" &&
                        "sticky left-0 z-20 w-12 bg-primary/5"
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  onClick={() => onRowClick?.(row.original)}
                  className={cn(
                    "hover:bg-black/5 dark:hover:bg-white/5 data-[state=selected]:bg-primary/10 border-b border-border/20 transition-colors",
                    onRowClick && "cursor-pointer"
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      onClick={(event) => {
                        if (cell.column.id === "select") event.stopPropagation();
                      }}
                      className={cn(
                        "px-4 py-3 text-sm text-slate-700",
                        cell.column.id === "select" &&
                          cn("sticky left-0 z-10 w-12", row.getIsSelected() ? "bg-primary/10" : "bg-card")
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={tableColumns.length}
                  className="h-32 text-center text-sm text-slate-500"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
