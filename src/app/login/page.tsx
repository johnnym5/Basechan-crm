"use client";

import { useEffect, useState } from "react";
import { GoogleAuthProvider, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { isRateLimited } from "@/lib/utils";
import { buildPendingProfile, resolveTrustedIdentity } from "@/lib/security/auth-claims";
import { classifySignupAccount, isTrustedAccountRoleAllowed, normalizeAccountEmail } from "@/lib/security/account-classification";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile, loading: authLoading, isSuperAdmin, accessState } = useAuth();

  useEffect(() => {
    if (!authLoading && user && !user.isAnonymous && accessState === "ready" && (profile || isSuperAdmin)) {
      router.replace("/dashboard");
    }
  }, [user, profile, authLoading, isSuperAdmin, accessState, router]);

  const finishSignIn = async (firebaseUser: typeof auth.currentUser) => {
    if (!firebaseUser) throw new Error("Sign-in could not be completed.");
    const normalizedEmail = normalizeAccountEmail(firebaseUser.email || "");
    let partnerEntry: Record<string, unknown> | null = null;
    if (normalizedEmail) {
      const partnerSnapshot = await getDoc(doc(db, "partnerAgentWhitelist", normalizedEmail));
      if (partnerSnapshot.exists() && partnerSnapshot.data().active === true) partnerEntry = partnerSnapshot.data();
    }
    const requestedRole = classifySignupAccount(normalizedEmail, partnerEntry ? [normalizedEmail] : []);
    const token = await firebaseUser.getIdTokenResult(true);
    const identity = resolveTrustedIdentity(token.claims as Record<string, unknown>, null, firebaseUser.uid);
    if (identity.state === "ready") {
      const roleMatches = isTrustedAccountRoleAllowed(normalizedEmail, identity.identity.role,
        typeof partnerEntry?.agencyId === "string" ? partnerEntry.agencyId : undefined,
        identity.identity.agencyId);
      if ((!firebaseUser.emailVerified && requestedRole !== "student") || !roleMatches) {
        await auth.signOut();
        throw new Error("This account's access type is not approved. Contact your administrator if you believe this is an error.");
      }
      router.replace("/dashboard");
      return;
    }

    const profileRef = doc(db, "users", firebaseUser.uid);
    const profileSnapshot = await getDoc(profileRef);
    if (!profileSnapshot.exists()) {
      await setDoc(profileRef, {
        ...buildPendingProfile(firebaseUser.uid, {
          fullName: firebaseUser.displayName || "",
          email: normalizedEmail,
          organisationName: typeof partnerEntry?.organisationName === "string" ? partnerEntry.organisationName : "",
        }, Date.now()),
        requestedRole,
      });
    }
    if (requestedRole === "student") {
      if (!firebaseUser.emailVerified) {
        await sendEmailVerification(firebaseUser);
        await auth.signOut();
        toast({ title: "Verify your email", description: "We sent a verification link. After verifying, sign in again to request a student profile link." });
        return;
      }
      router.replace("/link-student");
      return;
    }
    await auth.signOut();
    const title = requestedRole === "admin" ? "Initial admin setup required" : "Account setup pending";
    const description = requestedRole === "admin"
        ? "This account is recognized as the initial admin, but Firebase access has not been provisioned yet. Complete the one-time local admin setup, then sign in again."
        : `Your ${requestedRole} account is recognized, but its Firebase access has not been provisioned yet. Ask the project administrator to complete account setup.`;
    toast({ title, description });
  };

  const handleEmailSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading || isRateLimited("login_attempt", 10, 60000)) {
      if (!loading) toast({ variant: "destructive", title: "Please wait", description: "Too many sign-in attempts. Try again shortly." });
      return;
    }
    setLoading(true);
    setError("");
    try {
      const credentials = await signInWithEmailAndPassword(auth, normalizeAccountEmail(email), password);
      await finishSignIn(credentials.user);
    } catch (cause) {
      const code = (cause as { code?: string }).code;
      const message = code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found"
        ? "Email or password is incorrect."
        : (cause as Error).message || "Sign-in failed. Please try again.";
      setError(message);
      toast({ variant: "destructive", title: "Unable to sign in", description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      await finishSignIn(result.user);
    } catch (cause) {
      const code = (cause as { code?: string }).code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      const message = code === "auth/operation-not-allowed"
        ? "Google sign-in is not enabled for this Firebase project."
        : (cause as Error).message || "Google sign-in failed. Please try again.";
      setError(message);
      toast({ variant: "destructive", title: "Unable to sign in", description: message });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    const normalizedEmail = normalizeAccountEmail(email);
    if (!normalizedEmail) {
      setError("Enter your email address first.");
      return;
    }
    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
    } catch {
      // Keep the response identical whether or not the email is registered.
    } finally {
      setResetting(false);
      toast({ title: "Check your inbox", description: "If an account exists for that email, reset instructions will arrive shortly." });
    }
  };

  if (authLoading) return <div className="flex min-h-screen items-center justify-center bg-slate-50"><Loader2 className="size-8 animate-spin text-primary" /></div>;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-4">
      <Card className="w-full max-w-md overflow-hidden rounded-3xl border-0 bg-white shadow-xl shadow-slate-900/10">
        <div className="h-1.5 bg-primary" />
        <CardHeader className="space-y-4 pt-9 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-white">B</div>
          <div>
            <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">Welcome to Basechan</CardTitle>
            <CardDescription className="mt-2">Sign in to continue to your account</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <Button type="button" variant="outline" onClick={() => void handleGoogleSignIn()} disabled={loading} className="h-12 w-full rounded-xl border-slate-200 bg-white font-semibold text-slate-700">
            {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <span aria-hidden="true" className="mr-3 font-bold text-blue-600">G</span>}
            Continue with Google
          </Button>
          <div className="relative"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-slate-400">or sign in with email</span></div></div>
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} disabled={loading} placeholder="you@example.com" className="h-11 rounded-xl" /></div>
            <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="password">Password</Label><button type="button" onClick={() => void handlePasswordReset()} disabled={resetting || loading} className="text-xs font-medium text-primary hover:underline">{resetting ? "Sending…" : "Forgot password?"}</button></div><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} disabled={loading} placeholder="Enter your password" className="h-11 rounded-xl" /></div>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl font-semibold">{loading ? <Loader2 className="size-4 animate-spin" /> : <>Sign in <ArrowRight className="ml-2 size-4" /></>}</Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t border-slate-100 bg-slate-50/70 px-6 py-5 text-sm text-slate-600">
          New to Basechan? <Link href="/signup" className="ml-1 font-semibold text-primary hover:underline">Create an account</Link>
        </CardFooter>
      </Card>
    </main>
  );
}
