"use client";

import { cn } from "@/lib/utils";

export function MaterialSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-[32px] bg-[#FFFBFE] p-5 ring-1 ring-[#E7E0EC]", className)}>
      <div className="h-5 w-40 animate-pulse rounded-full bg-[#E7E0EC]" />
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-3xl bg-[#F7F2FA]" />
        <div className="h-24 animate-pulse rounded-3xl bg-[#F7F2FA]" />
        <div className="h-24 animate-pulse rounded-3xl bg-[#F7F2FA]" />
      </div>
    </div>
  );
}
