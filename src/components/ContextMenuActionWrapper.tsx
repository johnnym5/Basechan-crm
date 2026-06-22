"use client";

import React, { useRef } from 'react';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { cn } from "@/lib/utils";

interface ContextMenuActionWrapperProps {
  children: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  as?: React.ElementType;
  [key: string]: any;
}

/**
 * Universal Action Wrapper
 * Handles Right Click (Desktop) and Long Press (Mobile) to surface contextual actions.
 * Supports 'as' prop to render specific elements (e.g., 'tr' for table rows).
 */
export function ContextMenuActionWrapper({ 
  children, 
  content, 
  className,
  as: Component = "div",
  ...props
}: ContextMenuActionWrapperProps) {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    // Start long press timer
    const target = e.target as HTMLElement;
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
        <Component 
          className={cn("cursor-pointer", className)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchMove={handleTouchEnd}
          {...props}
        >
          {children}
        </Component>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56 p-2 rounded-xl border-none shadow-2xl">
        {content}
      </ContextMenuContent>
    </ContextMenu>
  );
}
