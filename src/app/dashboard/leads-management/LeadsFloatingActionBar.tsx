"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Trash2,
  UserPlus,
  GraduationCap,
  Pencil,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { statusColors, type Lead } from "@/components/layout/columns";
import { useUIStore } from "@/store/useUIStore";

interface LeadsFloatingActionBarProps {
  selectedCount: number;
  selectedLeads: Lead[];
  onAssign?: () => void;
  onStatusChange?: (status: Lead["status"]) => void;
  onDelete?: () => void;
  onClearSelection: () => void;
  onEditLead?: (lead: Lead) => void;
}

export function LeadsFloatingActionBar({
  selectedCount,
  selectedLeads,
  onAssign,
  onStatusChange,
  onDelete,
  onClearSelection,
  onEditLead,
}: LeadsFloatingActionBarProps) {
  const isSingle = selectedCount === 1;
  const singleLead = isSingle ? selectedLeads[0] : null;

  const canConvert =
    selectedLeads.length > 0 &&
    selectedLeads.every((lead) => lead.status !== "Converted");

  const handleEdit = () => {
    if (isSingle && singleLead) {
      if (onEditLead) {
        onEditLead(singleLead);
      } else {
        useUIStore.getState().openModal("lead-profile", { lead: singleLead });
      }
    }
  };

  const handleConvert = () => {
    if (isSingle && singleLead) {
      useUIStore.getState().openModal("convert-lead", { lead: singleLead });
    } else if (onStatusChange) {
      onStatusChange("Converted");
    }
  };

  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="flex items-center gap-3 p-2.5 px-4 rounded-full bg-slate-900/95 text-white shadow-2xl border border-white/10 backdrop-blur-md">
            {/* Clear button + Count */}
            <div className="flex items-center gap-2 pr-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={onClearSelection}
                className="h-7 w-7 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Clear selection</span>
              </Button>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                {selectedCount} {isSingle ? "Lead" : "Leads"} Selected
              </span>
            </div>

            <div className="h-5 w-px bg-white/20" />

            {/* Actions: Single vs Batch */}
            <div className="flex items-center gap-2">
              {isSingle ? (
                <>
                  {/* SINGLE LEAD ACTIONS */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                    className="rounded-full text-xs font-semibold gap-1.5 hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Profile
                  </Button>

                  {canConvert && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleConvert}
                      className="rounded-full text-xs font-semibold gap-1.5 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                    >
                      <GraduationCap className="h-4 w-4" />
                      Convert to Student
                    </Button>
                  )}

                  {onAssign && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onAssign}
                      className="rounded-full text-xs font-semibold gap-1.5 hover:bg-white/10"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Assign
                    </Button>
                  )}

                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onDelete}
                      className="rounded-full text-xs font-semibold gap-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  )}
                </>
              ) : (
                <>
                  {/* BATCH ACTIONS */}
                  {onStatusChange && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-full text-xs font-semibold gap-1.5 hover:bg-white/10"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Batch Edit Status
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="center" className="w-48">
                        <DropdownMenuLabel className="text-xs text-muted-foreground">
                          Set Pipeline Status
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {(Object.keys(statusColors) as Array<Lead["status"]>).map(
                          (status) => (
                            <DropdownMenuItem
                              key={status}
                              onClick={() => onStatusChange(status)}
                              className="text-xs font-semibold"
                            >
                              {status}
                            </DropdownMenuItem>
                          )
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}

                  {canConvert && onStatusChange && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onStatusChange("Converted")}
                      className="rounded-full text-xs font-semibold gap-1.5 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                    >
                      <GraduationCap className="h-4 w-4" />
                      Batch Convert
                    </Button>
                  )}

                  {onAssign && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onAssign}
                      className="rounded-full text-xs font-semibold gap-1.5 hover:bg-white/10"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Batch Assign
                    </Button>
                  )}

                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onDelete}
                      className="rounded-full text-xs font-semibold gap-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Batch Delete
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}