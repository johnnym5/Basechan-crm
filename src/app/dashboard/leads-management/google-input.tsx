"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input, type InputProps } from "@/components/ui/input";

interface GoogleInputProps extends InputProps {
    label: string;
}

const GoogleInput = React.forwardRef<HTMLInputElement, GoogleInputProps>(
    ({ className, label, id, ...props }, ref) => {
        return (
            <div className="group relative">
                <Input
                    id={id}
                    ref={ref}
                    className={cn(
                        "peer h-14 rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 pt-6 text-base font-medium placeholder:text-transparent focus:border-b-2 focus:border-primary focus:ring-0",
                        className
                    )}
                    placeholder={label}
                    {...props}
                />
                <Label
                    htmlFor={id}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-base text-muted-foreground transition-all duration-200 ease-in-out group-focus-within:top-2 group-focus-within:-translate-y-0 group-focus-within:text-xs group-focus-within:text-primary peer-[:not(:placeholder-shown)]:top-1/2 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:text-base peer-[:not(:placeholder-shown)]:text-muted-foreground peer-[:not(:placeholder-shown):focus]:top-2 peer-[:not(:placeholder-shown):focus]:text-xs"
                >
                    {label}
                </Label>
            </div>
        );
    }
);
GoogleInput.displayName = "GoogleInput";

export { GoogleInput };