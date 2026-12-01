"use client";

import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, updateDoc, where, writeBatch } from "firebase/firestore";
import { Check, Loader2, Mail, UserRound, X } from "lucide-react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface StudentAccountLinkRequest {
  id: string;
  uid: string;
  studentId: string;
  agencyId: string;
  email: string;
  fullName?: string;
  status: "Pending" | "Approved" | "Rejected";
  createdAt: number;
}

export function StudentAccountLinkRequestsPanel() {
  const { trustedIdentity } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<StudentAccountLinkRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    if (!trustedIdentity || !["admin", "superadmin", "counselor", "operations"].includes(trustedIdentity.role)) {
      setRequests([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const requestsQuery = query(
      collection(db, "studentAccountLinkRequests"),
      where("agencyId", "==", trustedIdentity.agencyId),
    );
    return onSnapshot(requestsQuery, (snapshot) => {
      setRequests(snapshot.docs
        .map((record) => ({ id: record.id, ...record.data() } as StudentAccountLinkRequest))
        .filter((request) => request.status === "Pending")
        .sort((a, b) => b.createdAt - a.createdAt));
      setLoading(false);
    }, (error) => {
      console.error("Could not load student account link requests:", error);
      setRequests([]);
      setLoading(false);
    });
  }, [trustedIdentity]);

  const review = async (request: StudentAccountLinkRequest, approve: boolean) => {
    if (!trustedIdentity || busyId) return;
    setBusyId(request.id);
    const now = Date.now();
    try {
      if (approve) {
        const batch = writeBatch(db);
        batch.update(doc(db, "studentAccountLinkRequests", request.id), {
          status: "Approved", reviewedBy: trustedIdentity.uid, reviewedAt: now, updatedAt: now,
        });
        batch.update(doc(db, "students", request.studentId), {
          userId: request.uid,
          accountLinkRequestId: request.id,
          accountLinkedAt: now,
          accountLinkedBy: trustedIdentity.uid,
          updatedAt: now,
        });
        await batch.commit();
        toast({ title: "Profile linked", description: "The student account is linked. Trusted portal access still requires account provisioning." });
      } else {
        await updateDoc(doc(db, "studentAccountLinkRequests", request.id), {
          status: "Rejected", reviewedBy: trustedIdentity.uid, reviewedAt: now, updatedAt: now,
        });
        toast({ title: "Request declined", description: "The student will need to contact their adviser." });
      }
    } catch (error) {
      console.error("Could not review student account link request:", error);
      toast({ variant: "destructive", title: "Review failed", description: "The profile may already be linked. Refresh the request list and try again." });
    } finally {
      setBusyId("");
    }
  };

  if (loading) return <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" />Loading link requests…</div>;
  if (!trustedIdentity || !["admin", "superadmin", "counselor", "operations"].includes(trustedIdentity.role)) {
    return <div className="p-8 text-center text-sm text-slate-500">You do not have permission to review student account links.</div>;
  }
  if (requests.length === 0) return <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center"><Mail className="size-9 text-slate-300" /><p className="font-medium text-slate-700">No pending link requests</p><p className="max-w-sm text-sm text-slate-500">Verified student requests will appear here for review.</p></div>;

  return <div className="overflow-auto"><div className="min-w-[680px]"><div className="grid grid-cols-[1.3fr_1.3fr_1fr_auto] items-center gap-4 border-b bg-slate-50/80 px-6 py-3 text-xs font-semibold uppercase text-slate-500"><span>Student account</span><span>Requested profile</span><span>Requested</span><span>Review</span></div>{requests.map((request) => <div key={request.id} className="grid grid-cols-[1.3fr_1.3fr_1fr_auto] items-center gap-4 border-b border-slate-100 px-6 py-4"><div className="flex min-w-0 items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><UserRound className="size-4" /></span><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-900">{request.fullName || "Student"}</p><p className="truncate text-xs text-slate-500">{request.email}</p></div></div><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">Student ID {request.studentId}</p><p className="truncate text-xs text-slate-500">Agency {request.agencyId}</p></div><span className="text-xs text-slate-500">{new Date(request.createdAt).toLocaleDateString()}</span><div className="flex gap-2"><Button type="button" size="sm" onClick={() => void review(request, true)} disabled={!!busyId} className="h-8 rounded-full bg-emerald-600 px-3 hover:bg-emerald-700">{busyId === request.id ? <Loader2 className="size-4 animate-spin" /> : <Check className="mr-1 size-3.5" />}Approve</Button><Button type="button" size="sm" variant="outline" onClick={() => void review(request, false)} disabled={!!busyId} className="h-8 rounded-full px-3"><X className="mr-1 size-3.5" />Decline</Button></div></div>)}</div></div>;
}
