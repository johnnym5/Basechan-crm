"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LeadsManagementCompatibilityPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/leads");
  }, [router]);

  return <div className="p-6 text-sm text-muted-foreground">Opening Leads…</div>;
}
