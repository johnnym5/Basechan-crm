"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { ApplicationDashboard } from "@/components/applications/ApplicationDashboard";

export default function ApplicationsPage() {
  const router = useRouter();
  const { trustedIdentity } = useAuth();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";
  const { students, loading } = useStudents();

  useEffect(() => {
    if (isPortalUser) router.replace("/dashboard/admissions");
  }, [isPortalUser, router]);

  if (loading || isPortalUser) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="size-6 animate-spin text-blue-600" /></div>;
  }

  return <ApplicationDashboard students={students} />;
}
