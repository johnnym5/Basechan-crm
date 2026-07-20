'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface GoogleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

const GoogleInput = React.forwardRef<HTMLInputElement, GoogleInputProps>(
  ({ className, label, id, type, ...props }, ref) => {
    const inputId = id || React.useId();
    return (
      <div className="group relative w-full">
        <Label
          htmlFor={inputId}
          className="absolute left-4 top-2 text-xs font-medium text-muted-foreground transition-all group-focus-within:text-primary"
        >
          {label}
        </Label>
        <Input
          type={type}
          id={inputId}
          ref={ref}
          className={cn(
            'h-14 w-full rounded-b-none rounded-t-md border-0 border-b border-gray-300 bg-gray-100/50 px-4 pt-6 text-base ring-offset-background focus-visible:ring-0 focus-visible:ring-offset-0 dark:border-gray-700 dark:bg-gray-800/50',
            'border-b-2 border-transparent focus-visible:border-b-primary focus-visible:ring-transparent focus:border-b-primary',
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
GoogleInput.displayName = 'GoogleInput';

export { GoogleInput };
