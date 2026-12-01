'use client';

import * as React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface MaterialFilledSelectProps extends React.ComponentProps<typeof Select> {
  label: string;
  placeholder: string;
  items: { value: string; label: string }[];
  id?: string;
}

const MaterialFilledSelect = React.forwardRef<
  React.ElementRef<typeof SelectTrigger>,
  MaterialFilledSelectProps
>(({ label, placeholder, items, id, onValueChange, defaultValue, disabled, ...props }, ref) => {
  const selectId = id || React.useId();
  return (
    <div className="flex flex-col gap-1 w-full">
      <Label htmlFor={selectId} className="text-xs text-muted-foreground px-1">
        {label}
      </Label>
      <div className="group rounded-t-md border-b-2 border-input/50 focus-within:border-primary">
        <Select onValueChange={onValueChange} defaultValue={defaultValue} disabled={disabled} {...props}>
          <SelectTrigger ref={ref} id={selectId} className="h-14 w-full border-0 bg-gray-100/80 px-4 text-base ring-offset-0 focus:ring-0 dark:bg-black/20">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>{items.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent>
        </Select>
      </div>
    </div>
  );
});
MaterialFilledSelect.displayName = 'MaterialFilledSelect';

export { MaterialFilledSelect };
