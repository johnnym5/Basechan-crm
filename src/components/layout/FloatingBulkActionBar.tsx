"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Tag, UserPlus, Mail, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FloatingBulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onUpdateStatus?: () => void;
  onAssignAgent?: () => void;
  onSendMessage?: () => void;
  onDelete?: () => void;
}

export function FloatingBulkActionBar({
  selectedCount,
  onClearSelection,
  onUpdateStatus,
  onAssignAgent,
  onSendMessage,
  onDelete,
}: FloatingBulkActionBarProps) {
  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-surface-variant text-foreground px-6 py-3 rounded-full shadow-2xl border border-muted backdrop-blur-md"
        >
          {/* Left Side: Close Icon & Count */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClearSelection}
              className="h-8 w-8 rounded-full hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Clear selection</span>
            </Button>
            <span className="text-sm font-semibold whitespace-nowrap">
              {selectedCount} selected
            </span>
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-muted-foreground/30" />

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* 1. Update Status */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onUpdateStatus}
              title="Update Status"
              className="h-9 w-9 rounded-full hover:bg-muted/50 transition-colors text-foreground"
            >
              <Tag className="h-4.5 w-4.5" />
              <span className="sr-only">Update Status</span>
            </Button>

            {/* 2. Assign Agent */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onAssignAgent}
              title="Assign Agent"
              className="h-9 w-9 rounded-full hover:bg-muted/50 transition-colors text-foreground"
            >
              <UserPlus className="h-4.5 w-4.5" />
              <span className="sr-only">Assign Agent</span>
            </Button>

            {/* 3. Send Message */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onSendMessage}
              title="Send Message"
              className="h-9 w-9 rounded-full hover:bg-muted/50 transition-colors text-foreground"
            >
              <Mail className="h-4.5 w-4.5" />
              <span className="sr-only">Send Message</span>
            </Button>

            {/* 4. Delete */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onDelete}
              title="Delete Selected"
              className="h-9 w-9 rounded-full hover:bg-destructive/10 transition-colors text-destructive"
            >
              <Trash2 className="h-4.5 w-4.5" />
              <span className="sr-only">Delete Selected</span>
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
