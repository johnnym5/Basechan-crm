import type { Student } from "@/lib/types";
import type { TrustedIdentity } from "@/lib/security/auth-claims";

export interface OverviewProgress {
  hasProfile: boolean;
  hasDocuments: boolean;
  hasApplication: boolean;
  hasOffer: boolean;
}
export type OverviewActionIcon = "profile" | "documents" | "programs" | "applications" | "visa";

export interface OverviewNextAction {
  title: string;
  detail: string;
  label: string;
  href: string;
  icon: OverviewActionIcon;
}

export function getLinkedPortalStudents(students: Student[], identity: TrustedIdentity | null): Student[] {
  if (!identity || !["student", "parent"].includes(identity.role)) return [];
  return students.filter((student) => student.agencyId === identity.agencyId && (
    identity.role === "student" ? student.userId === identity.uid : student.parentId === identity.uid
  ));
}

export function getOverviewNextAction(progress: OverviewProgress): OverviewNextAction {
  if (!progress.hasProfile) {
    return { title: "Complete your profile", detail: "Add your contact and academic information.", label: "Update profile", href: "/dashboard/profile", icon: "profile" };
  }
  if (!progress.hasDocuments) {
    return { title: "Review document requirements", detail: "Check which documents may be needed for your study options.", label: "Review documents", href: "/dashboard/documents", icon: "documents" };
  }
  if (!progress.hasApplication) {
    return { title: "Explore study programs", detail: "Find a course and discuss your options with an adviser.", label: "Explore programs", href: "/dashboard/programs", icon: "programs" };
  }
  if (!progress.hasOffer) {
    return { title: "Track your applications", detail: "Check application updates and any next steps.", label: "View applications", href: "/dashboard/admissions", icon: "applications" };
  }
  return { title: "Prepare for your next step", detail: "Review visa and arrival guidance with your adviser.", label: "View visa guidance", href: "/dashboard/visa", icon: "visa" };
}
