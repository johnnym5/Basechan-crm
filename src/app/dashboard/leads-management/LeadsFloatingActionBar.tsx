"use client";

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Trash2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { statusColors, Lead } from './columns';

interface LeadsFloatingActionBarProps {
    selectedCount: number;
    onAssign: () => void;
    onStatusChange: (status: Lead['status']) => void;
    onDelete: () => void;
    onClearSelection: () => void;
}

export function LeadsFloatingActionBar({
    selectedCount,
    onAssign,
    onStatusChange,
    onDelete,
    onClearSelection,
}: LeadsFloatingActionBarProps) {
    return (
        <AnimatePresence>
            {selectedCount > 0 && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
                >
                    <div className="flex items-center gap-4 p-2 rounded-2xl bg-slate-800 text-white shadow-lg border border-white/10">
                        <div className="px-3">
                            <p className="text-sm font-medium">{selectedCount} selected</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" onClick={onAssign}><UserPlus className="mr-2" /> Assign</Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><CheckCircle2 className="mr-2" /> Mark as...</Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="center">
                                    <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {(Object.keys(statusColors) as Array<Lead['status']>).map((status) => (<DropdownMenuItem key={status} onClick={() => onStatusChange(status)}>{status}</DropdownMenuItem>))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-400 hover:bg-red-400/10" onClick={onDelete}><Trash2 className="mr-2" /> Delete</Button>
                        </div>
                        <Button variant="ghost" size="sm" onClick={onClearSelection}>Clear</Button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}