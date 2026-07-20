"use client";

import * as React from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    type SelectProps,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface GoogleSelectProps extends SelectProps {
    label: string;
    placeholder: string;
    items: { value: string; label: string }[];
}

const GoogleSelect = React.forwardRef<
    React.ElementRef<typeof SelectTrigger>,
    GoogleSelectProps
>(({ label, placeholder, items, onValueChange, defaultValue, ...props }, ref) => {
    const [hasValue, setHasValue] = React.useState(!!defaultValue);
    const [isOpen, setIsOpen] = React.useState(false);

    const handleValueChange = (value: string) => {
        setHasValue(!!value);
        if (onValueChange) {
            onValueChange(value);
        }
    };

    return (
        <div className="group relative">
            <Label
                className={cn(
                    "absolute left-4 z-10 text-muted-foreground transition-all duration-200 ease-in-out",
                    hasValue || isOpen ? "top-2 text-xs" : "top-1/2 -translate-y-1/2 text-base",
                    isOpen && "text-primary"
                )}
            >
                {label}
            </Label>
            <Select onValueChange={handleValueChange} defaultValue={defaultValue} onOpenChange={setIsOpen} {...props}>
                <SelectTrigger ref={ref} className="h-14 rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-base font-medium focus:border-b-2 focus:border-primary focus:ring-0">
                    <SelectValue placeholder={!hasValue && !isOpen ? placeholder : ''} className={cn(hasValue && "pt-4")} />
                </SelectTrigger>
                <SelectContent>
                    {items.map(item => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}
                </SelectContent>
            </Select>
        </div>
    );
});
GoogleSelect.displayName = "GoogleSelect";

export { GoogleSelect };