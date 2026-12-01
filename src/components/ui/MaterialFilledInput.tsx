'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface MaterialFilledInputProps extends Omit<React.ComponentProps<'input'>, 'prefix'> {
  label: string;
  prefix?: React.ReactNode;
}

const MaterialFilledInput = React.forwardRef<HTMLInputElement, MaterialFilledInputProps>(
  ({ className, label, id, prefix, ...props }, ref) => {
    const inputId = id || React.useId();
    return (
      <div className="flex flex-col gap-1 w-full">
        <Label htmlFor={inputId} className="text-xs text-muted-foreground px-1">
          {label}
        </Label>
        <div className="group flex items-center bg-gray-100/80 dark:bg-black/20 rounded-t-md border-b-2 border-input/50 focus-within:border-primary">
          {prefix && <span className="pl-4 pr-2 text-base text-muted-foreground">{prefix}</span>}
          <Input
            id={inputId}
            ref={ref}
            className={cn("h-14 w-full border-0 bg-transparent text-base ring-offset-0 placeholder:text-muted-foreground/60 focus-visible:ring-0", prefix ? "pl-2 pr-4" : "px-4", className)}
            {...props}
          />
        </div>
      </div>
    );
  }
);
MaterialFilledInput.displayName = 'MaterialFilledInput';

export { MaterialFilledInput };
