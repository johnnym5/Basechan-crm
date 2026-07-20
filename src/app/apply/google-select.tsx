'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type SelectProps,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface GoogleSelectProps extends SelectProps {
  label: string;
  placeholder: string;
  items: { value: string; label: string }[];
  id?: string;
}

const GoogleSelect = ({
  label,
  placeholder,
  items,
  id,
  ...props
}: GoogleSelectProps) => {
  const selectId = id || React.useId();
  return (
    <div className="group relative w-full">
      <Label
        htmlFor={selectId}
        className="absolute left-4 top-2 text-xs font-medium text-muted-foreground transition-all group-focus-within:text-primary"
      >
        {label}
      </Label>
      <Select {...props}>
        <SelectTrigger
          id={selectId}
          className={cn(
            'h-14 w-full rounded-b-none rounded-t-md border-0 border-b border-gray-300 bg-gray-100/50 px-4 pt-6 text-base ring-offset-background focus:ring-0 focus:ring-offset-0 dark:border-gray-700 dark:bg-gray-800/50',
            'border-b-2 border-transparent focus:border-b-primary',
            'data-[state=open]:border-b-primary',
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map(item => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
GoogleSelect.displayName = 'GoogleSelect';

export { GoogleSelect };