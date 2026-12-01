"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Trash2,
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
import type { ApplicationWithMeta } from "./applicationService";

interface AdmissionsFloatingActionBarProps {
  selectedCount: number;
  selectedApps: any[];
  allStatuses: string[];
  statusConfig: Record<string, { label: string; className: string }>;
  onStatusChange: (status: string) => void;
  onDelete: () => void;
  onClearSelection: () => void;
  canDelete: boolean;
  canEdit: boolean;
  onEdit: (application: ApplicationWithMeta) => void;
}

export function AdmissionsFloatingActionBar({
  selectedCount,
  selectedApps,
  allStatuses,
  statusConfig,
  onStatusChange,
  onDelete,
  onClearSelection,
  canDelete,
  canEdit,
  onEdit,
}: AdmissionsFloatingActionBarProps) {
  const isSingle = selectedCount === 1;
  const singleApp = isSingle ? selectedApps[0] : null;

  const handleEdit = () => {
    if (isSingle && singleApp) {
      onEdit(singleApp);
    }
  };

  const handleConvert = () => {
    onStatusChange("Enrolled");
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
                {selectedCount} {isSingle ? "Application" : "Applications"} Selected
              </span>
            </div>

            <div className="h-5 w-px bg-white/20" />

            {/* Actions: Single vs Batch */}
            <div className="flex items-center gap-2">
              {canEdit && (isSingle ? (
                <>
                  {/* SINGLE APPLICATION ACTIONS */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                    className="rounded-full text-xs font-semibold gap-1.5 hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Application
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleConvert}
                    className="rounded-full text-xs font-semibold gap-1.5 bg-purple-500/20 text-purple-300 hover:bg-purple-500/30"
                  >
                    <GraduationCap className="h-4 w-4" />
                    Enroll Student
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-full text-xs font-semibold gap-1.5 hover:bg-white/10"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Status
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="w-48">
                      <DropdownMenuLabel className="text-xs text-muted-foreground">
                        Change Status
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {allStatuses.map((s) => (
                        <DropdownMenuItem
                          key={s}
                          onClick={() => onStatusChange(s)}
                          className="text-xs font-semibold"
                        >
                          {statusConfig[s]?.label ?? s}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {canDelete && <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    className="rounded-full text-xs font-semibold gap-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>}
                </>
              ) : (
                <>
                  {/* BATCH APPLICATION ACTIONS */}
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
                        Set Application Status
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {allStatuses.map((s) => (
                        <DropdownMenuItem
                          key={s}
                          onClick={() => onStatusChange(s)}
                          className="text-xs font-semibold"
                        >
                          {statusConfig[s]?.label ?? s}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onStatusChange("Enrolled")}
                    className="rounded-full text-xs font-semibold gap-1.5 bg-purple-500/20 text-purple-300 hover:bg-purple-500/30"
                  >
                    <GraduationCap className="h-4 w-4" />
                    Batch Enroll
                  </Button>

                  {canDelete && <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    className="rounded-full text-xs font-semibold gap-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Batch Delete
                  </Button>}
                </>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
