"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, doc, getDoc, getDocs, query, setDoc, where } from "firebase/firestore";
import { reload, sendEmailVerification } from "firebase/auth";
import { ArrowRight, CheckCircle2, Loader2, MailCheck, ShieldCheck } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import type { Student } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type LinkRequestStatus = "Pending" | "Approved" | "Rejected";
type LinkCandidate = Pick<Student, "id" | "agencyId" | "name" | "email" | "userId">;

function requestDocumentId(uid: string, studentId: string) {
  return `${uid}_${encodeURIComponent(studentId)}`;
}

export default function LinkStudentPage() {
  const { user, loading: authLoading, accessState, trustedIdentity } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [candidates, setCandidates] = useState<LinkCandidate[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [requestStatus, setRequestStatus] = useState<LinkRequestStatus | null>(null);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshingVerification, setRefreshingVerification] = useState(false);
  const [error, setError] = useState("");

  const loadCandidates = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser?.emailVerified || !currentUser.email) return;
    setLoadingCandidates(true);
    setError("");
    try {
      const records = await getDocs(query(collection(db, "students"), where("email", "==", currentUser.email)));
      const matching = records.docs.map((record) => ({ id: record.id, ...record.data() } as LinkCandidate));
      setCandidates(matching);
      const available = matching.find((student) => !student.userId || student.userId === currentUser.uid);
      setSelectedId(available?.id ?? "");
      if (available) {
        const requestId = requestDocumentId(currentUser.uid, available.id);
        const existing = await getDoc(doc(db, "studentAccountLinkRequests", requestId));
        setRequestStatus(existing.exists() ? existing.data().status as LinkRequestStatus : null);
        if (available.userId === currentUser.uid) setRequestStatus("Approved");
      } else {
        setRequestStatus(null);
      }
    } catch (cause) {
      console.error("Could not load matching student profiles:", cause);
      setError("We couldn't look up a matching profile. Check your connection or contact your adviser.");
    } finally {
      setLoadingCandidates(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && trustedIdentity) router.replace("/dashboard");
  }, [authLoading, trustedIdentity, router]);

  useEffect(() => {
    if (!authLoading && user?.emailVerified) void loadCandidates();
  }, [authLoading, user, loadCandidates]);

  const refreshEmailVerification = async () => {
    if (!auth.currentUser) return;
    setRefreshingVerification(true);
    try {
      await reload(auth.currentUser);
      await auth.currentUser.getIdToken(true);
      if (auth.currentUser.emailVerified) {
        await loadCandidates();
      } else {
        setError("Email is not verified yet. Use the link we sent, then check again.");
      }
    } finally {
      setRefreshingVerification(false);
    }
  };

  const resendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      toast({ title: "Verification email sent", description: "Check your inbox and spam folder." });
    } catch {
      toast({ variant: "destructive", title: "Could not send email", description: "Please wait a moment and try again." });
    }
  };

  const submitRequest = async () => {
    const currentUser = auth.currentUser;
    const student = candidates.find((candidate) => candidate.id === selectedId);
    if (!currentUser?.emailVerified || !currentUser.email || !student || student.userId) return;
    setSubmitting(true);
    setError("");
    try {
      const id = requestDocumentId(currentUser.uid, student.id);
      await setDoc(doc(db, "studentAccountLinkRequests", id), {
        id,
        uid: currentUser.uid,
        studentId: student.id,
        agencyId: student.agencyId,
        email: currentUser.email,
        fullName: currentUser.displayName || "",
        status: "Pending",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      setRequestStatus("Pending");
      toast({ title: "Request sent", description: "Your adviser will review the profile match." });
    } catch (cause) {
      console.error("Student link request failed:", cause);
      setError("The request could not be saved. The profile may already be linked or your request is already under review.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || (trustedIdentity && accessState === "ready")) {
    return <main className="flex min-h-screen items-center justify-center bg-slate-50"><Loader2 className="size-7 animate-spin text-blue-600" /></main>;
  }

  const selected = candidates.find((candidate) => candidate.id === selectedId);
  const linkedToThisAccount = selected?.userId === user?.uid;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-4">
      <Card className="w-full max-w-xl overflow-hidden rounded-3xl border-0 bg-white">
        <div className="h-1.5 bg-blue-600" />
        <CardHeader className="space-y-3 px-6 pt-8 sm:px-8">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><ShieldCheck className="size-6" /></div>
          <div><CardTitle className="text-xl">Link your student profile</CardTitle><CardDescription className="mt-1">We only show profiles that match your verified sign-in email. Staff must approve the link before portal access is enabled.</CardDescription></div>
        </CardHeader>
        <CardContent className="space-y-5 px-6 pb-8 sm:px-8">
          {!user ? <div className="space-y-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600"><p>Sign in with the account you used for your application to continue.</p><Button type="button" onClick={() => router.replace("/login")} className="rounded-full">Go to sign in</Button></div>
            : !user.emailVerified ? <div className="space-y-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900"><p>Verify {user.email || "your email"} before requesting a profile link.</p><div className="flex flex-wrap gap-2"><Button type="button" size="sm" onClick={() => void resendVerification()} className="rounded-full">Resend verification</Button><Button type="button" size="sm" variant="outline" onClick={() => void refreshEmailVerification()} disabled={refreshingVerification} className="rounded-full">{refreshingVerification ? <Loader2 className="size-4 animate-spin" /> : <MailCheck className="mr-2 size-4" />}I verified</Button></div></div>
              : loadingCandidates ? <div className="flex items-center gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600"><Loader2 className="size-4 animate-spin" />Looking up matching profiles…</div>
                : candidates.length === 0 ? <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No existing student record matches <strong>{user.email}</strong>. Ask your adviser to check the email on your application.</div>
                  : <div className="space-y-3"><Label htmlFor="student-profile">Matching profile</Label><select id="student-profile" value={selectedId} onChange={(event) => { const id = event.target.value; setSelectedId(id); const target = candidates.find((student) => student.id === id); if (target?.userId === user.uid) { setRequestStatus("Approved"); return; } void getDoc(doc(db, "studentAccountLinkRequests", requestDocumentId(user.uid, id))).then((snapshot) => setRequestStatus(snapshot.exists() ? snapshot.data().status as LinkRequestStatus : null)); }} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm" >{candidates.map((student) => <option key={student.id} value={student.id} disabled={!!student.userId && student.userId !== user.uid}>{student.name || "Student profile"} · ID {student.id}{student.userId && student.userId !== user.uid ? " (already linked)" : ""}</option>)}</select>
                    {requestStatus === "Pending" && <div className="flex items-start gap-2 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900"><MailCheck className="mt-0.5 size-4 shrink-0" /><span>Your request is awaiting staff review. This does not grant access yet.</span></div>}
                    {requestStatus === "Rejected" && <div className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-900">This request was not approved. Contact your adviser to correct the profile details.</div>}
                    {linkedToThisAccount && <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900"><CheckCircle2 className="mt-0.5 size-4 shrink-0" /><span>Your profile is linked. Portal access is waiting for secure account activation.</span></div>}
                  </div>}
          {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><Button type="button" variant="ghost" onClick={() => void auth.signOut()} className="rounded-full">Sign out</Button>{candidates.length > 0 && !requestStatus && !linkedToThisAccount && <Button type="button" onClick={() => void submitRequest()} disabled={!selected || !!selected.userId || submitting} className="rounded-full">{submitting ? <Loader2 className="size-4 animate-spin" /> : <>Request link <ArrowRight className="ml-2 size-4" /></>}</Button>}</div>
        </CardContent>
      </Card>
    </main>
  );
}
