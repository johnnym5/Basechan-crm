"use client";

import { useState } from "react";
import {
    ColumnDef,
    ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getSortedRowModel,
    SortingState,
    Table as ReactTable,
    useReactTable,
} from "@tanstack/react-table";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuSeparator,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Input } from "@/components/ui/input";
import { ChevronDown, Trash2, Edit, CheckCircle2 } from "lucide-react";
import { Lead, statusColors } from "./columns";
import { DataTableFacetedFilter } from "./data-table-faceted-filter";

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    onDeleteSelected: (leads: TData[], table: ReactTable<TData>) => void;
    onMarkSelectedAs: (leads: TData[], status: Lead['status'], table: ReactTable<TData>) => void;
    onEdit: (lead: TData) => void;
}

export function DataTable<TData extends Lead, TValue>({
    columns,
    data,
    onDeleteSelected,
    onMarkSelectedAs,
    onEdit,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [globalFilter, setGlobalFilter] = useState("");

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
        state: {
            sorting,
            rowSelection,
            columnFilters,
            globalFilter,
        },
    });

    const handleDeleteSelected = () => {
        const selectedRows = table.getFilteredSelectedRowModel().rows;
        onDeleteSelected(selectedRows.map(row => row.original), table);
    };

    const handleMarkSelected = (status: Lead['status']) => {
        const selectedRows = table.getFilteredSelectedRowModel().rows;
        onMarkSelectedAs(selectedRows.map(row => row.original), status, table);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div className="flex flex-1 items-center space-x-2">
                    <Input
                        placeholder="Filter leads..."
                        value={globalFilter ?? ""}
                        onChange={(event) => setGlobalFilter(event.target.value)}
                        className="h-9 w-[150px] lg:w-[250px]"
                    />
                    {table.getColumn("status") && (
                        <DataTableFacetedFilter
                            column={table.getColumn("status")}
                            title="Status"
                            options={Object.keys(statusColors).map(status => ({ label: status, value: status }))}
                        />
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {table.getFilteredSelectedRowModel().rows.length > 0 && (
                        <>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm" className="h-9">
                                        Mark as... ({table.getFilteredSelectedRowModel().rows.length})
                                        <ChevronDown className="ml-2 h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {(Object.keys(statusColors) as Array<Lead['status']>).map((status) => (
                                        <DropdownMenuItem key={status} onClick={() => handleMarkSelected(status)}>
                                            {status}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button variant="destructive" size="sm" onClick={handleDeleteSelected} className="h-9">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete ({table.getFilteredSelectedRowModel().rows.length})
                            </Button>
                        </>
                    )}
                </div>
            </div>
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <ContextMenu key={row.id}>
                                    <ContextMenuTrigger asChild>
                                        <TableRow
                                            key={row.id}
                                            data-state={row.getIsSelected() && "selected"}
                                            onContextMenuCapture={() => {
                                                if (!row.getIsSelected()) {
                                                    table.resetRowSelection();
                                                    row.toggleSelected(true);
                                                }
                                            }}
                                        >
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                                            ))}
                                        </TableRow>
                                    </ContextMenuTrigger>
                                    <ContextMenuContent className="w-64">
                                        {(() => {
                                            const selectedRows = table.getFilteredSelectedRowModel().rows;
                                            const numSelected = selectedRows.length;
                                            const selectedLeads = selectedRows.map(r => r.original);

                                            if (numSelected > 1) {
                                                return (
                                                    <>
                                                        <ContextMenuLabel>{numSelected} leads selected</ContextMenuLabel>
                                                        <ContextMenuSeparator />
                                                        <ContextMenuSub>
                                                            <ContextMenuSubTrigger><CheckCircle2 className="mr-2 h-4 w-4" />Mark as...</ContextMenuSubTrigger>
                                                            <ContextMenuSubContent>
                                                                {(Object.keys(statusColors) as Array<Lead['status']>).map((status) => (
                                                                    <ContextMenuItem key={status} onClick={() => handleMarkSelected(status)}>{status}</ContextMenuItem>
                                                                ))}
                                                            </ContextMenuSubContent>
                                                        </ContextMenuSub>
                                                        <ContextMenuSeparator />
                                                        <ContextMenuItem className="text-destructive" onClick={handleDeleteSelected}><Trash2 className="mr-2 h-4 w-4" />Delete {numSelected} leads</ContextMenuItem>
                                                    </>
                                                );
                                            }

                                            if (numSelected === 1) {
                                                const lead = selectedLeads[0];
                                                return (
                                                    <>
                                                        <ContextMenuItem onClick={() => onEdit(lead)}><Edit className="mr-2 h-4 w-4" />Edit "{lead.name}"</ContextMenuItem>
                                                        <ContextMenuSub>
                                                            <ContextMenuSubTrigger><CheckCircle2 className="mr-2 h-4 w-4" />Mark as...</ContextMenuSubTrigger>
                                                            <ContextMenuSubContent>
                                                                {(Object.keys(statusColors) as Array<Lead['status']>).map((status) => (
                                                                    <ContextMenuItem key={status} onClick={() => onMarkSelectedAs([lead], status, table)}>{status}</ContextMenuItem>
                                                                ))}
                                                            </ContextMenuSubContent>
                                                        </ContextMenuSub>
                                                        <ContextMenuSeparator />
                                                        <ContextMenuItem className="text-destructive" onClick={() => onDeleteSelected([lead], table)}><Trash2 className="mr-2 h-4 w-4" />Delete</ContextMenuItem>
                                                    </>
                                                );
                                            }
                                            return <ContextMenuItem disabled>No selection</ContextMenuItem>;
                                        })()}
                                    </ContextMenuContent>
                                </ContextMenu>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={columns.length} className="h-24 text-center">No results.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="flex-1 text-sm text-muted-foreground">
                {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s) selected.
            </div>
        </div>
    );
}