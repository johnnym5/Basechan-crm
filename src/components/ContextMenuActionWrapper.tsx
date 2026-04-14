"use client";

import React, { useRef } from 'react';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

interface ContextMenuActionWrapperProps {
  children: React.ReactNode;
  content: React.ReactNode;
  className?: string;
}

/**
 * Universal Action Wrapper
 * Handles Right Click (Desktop) and Long Press (Mobile) to surface contextual actions.
 */
export function ContextMenuActionWrapper({ children, content, className }: ContextMenuActionWrapperProps) {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    // Start long press timer
    const target = e.target;
    const { clientX, clientY } = e.touches[0];
    
    timerRef.current = setTimeout(() => {
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        view: window,
        button: 2,
        buttons: 0,
        clientX,
        clientY,
      });
      target.dispatchEvent(event);
    }, 500); // 500ms for long press
  };

  const handleTouchEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div 
          className={cn("cursor-pointer", className)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchMove={handleTouchEnd}
        >
          {children}
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56 p-2 rounded-xl border-none shadow-2xl">
        {content}
      </ContextMenuContent>
    </ContextMenu>
  );
}

import { cn } from "@/lib/utils";
