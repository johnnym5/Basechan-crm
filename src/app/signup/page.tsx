"use client";

import { useState } from "react";
import { createUserWithEmailAndPassword, GoogleAuthProvider, sendEmailVerification, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { buildPendingProfile, resolveTrustedIdentity } from "@/lib/security/auth-claims";
import { classifySignupAccount, isTrustedAccountRoleAllowed, normalizeAccountEmail } from "@/lib/security/account-classification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { toast } = useToast();

  const completeRegistration = async (user: typeof auth.currentUser, displayName?: string) => {
    if (!user) throw new Error("Could not create your account.");
    const normalizedEmail = normalizeAccountEmail(user.email || "");
    const partnerSnapshot = normalizedEmail
      ? await getDoc(doc(db, "partnerAgentWhitelist", normalizedEmail))
      : null;
    const partnerData = partnerSnapshot?.exists() ? partnerSnapshot.data() : null;
    const partnerEntry = partnerData?.active === true ? partnerData : null;
    const requestedRole = classifySignupAccount(normalizedEmail, partnerEntry ? [normalizedEmail] : []);
    const token = await user.getIdTokenResult(true);
    const identity = resolveTrustedIdentity(token.claims as Record<string, unknown>, null, user.uid);
    if (identity.state === "ready") {
      if (!isTrustedAccountRoleAllowed(normalizedEmail, identity.identity.role,
        typeof partnerEntry?.agencyId === "string" ? partnerEntry.agencyId : undefined,
        identity.identity.agencyId)) {
        await auth.signOut();
        throw new Error("This account's access type is not approved. Contact your administrator.");
      }
      router.replace("/dashboard");
      return;
    }
    const profileRef = doc(db, "users", user.uid);
    const existingProfile = await getDoc(profileRef);
    if (!existingProfile.exists()) {
      await setDoc(profileRef, {
        ...buildPendingProfile(user.uid, {
          fullName: name.trim() || displayName || user.displayName || "",
          email: normalizedEmail,
          phone,
          organisationName: typeof partnerEntry?.organisationName === "string" ? partnerEntry.organisationName : "",
        }, Date.now()),
        requestedRole,
      });
    }
    if (requestedRole === "student") {
      if (!user.emailVerified) {
        await sendEmailVerification(user);
        await auth.signOut();
        setCreated(true);
        return;
      }
      router.replace("/link-student");
      return;
    }
    await auth.signOut();
    setCreated(true);
  };

  const handleCreateAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const credential = await createUserWithEmailAndPassword(auth, normalizeAccountEmail(email), password);
      await completeRegistration(credential.user);
    } catch (cause) {
      const code = (cause as { code?: string }).code;
      const message = code === "auth/email-already-in-use"
        ? "An account already exists for this email. Sign in instead."
        : (cause as Error).message || "Account creation failed.";
      setError(message);
      toast({ variant: "destructive", title: "Could not create account", description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const credential = await signInWithPopup(auth, provider);
      await completeRegistration(credential.user, credential.user.displayName || "");
    } catch (cause) {
      const code = (cause as { code?: string }).code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      const message = (cause as Error).message || "Google account creation failed.";
      setError(message);
      toast({ variant: "destructive", title: "Could not create account", description: message });
    } finally {
      setLoading(false);
    }
  };

  if (created) {
    return <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-4"><Card className="w-full max-w-md rounded-3xl border-0 text-center shadow-xl"><CardHeader><CardTitle>Check your email</CardTitle><CardDescription>Your account has been created.</CardDescription></CardHeader><CardContent className="space-y-3 text-sm text-slate-600"><p>Verify your email, then sign in to request a link to your existing student profile. Portal access is enabled only after staff review and secure account activation.</p><Button asChild className="w-full rounded-xl"><Link href="/login">Return to sign in</Link></Button></CardContent></Card></main>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-4">
      <Card className="w-full max-w-lg overflow-hidden rounded-3xl border-0 bg-white shadow-xl shadow-slate-900/10">
        <div className="h-1.5 bg-primary" />
        <CardHeader className="pt-8 text-center"><CardTitle className="text-2xl font-bold">Create your account</CardTitle><CardDescription>Accounts are automatically classified by your email and partner access.</CardDescription></CardHeader>
        <CardContent className="space-y-5">
          <Button type="button" variant="outline" disabled={loading} onClick={() => void handleGoogleSignup()} className="h-12 w-full rounded-xl"><span className="mr-3 font-bold text-blue-600">G</span>{loading ? <Loader2 className="size-4 animate-spin" /> : "Continue with Google"}</Button>
          <div className="relative"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-slate-400">or use email</span></div></div>
          <form onSubmit={handleCreateAccount} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} disabled={loading} className="rounded-xl" /></div>
            <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={loading} className="rounded-xl" /></div>
            <div className="space-y-2"><Label htmlFor="phone">Phone <span className="font-normal text-slate-400">(optional)</span></Label><Input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} disabled={loading} className="rounded-xl" /></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} disabled={loading} className="rounded-xl" /></div><div className="space-y-2"><Label htmlFor="confirm">Confirm password</Label><Input id="confirm" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} disabled={loading} className="rounded-xl" /></div></div>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl">{loading ? <Loader2 className="size-4 animate-spin" /> : <>Create account <ArrowRight className="ml-2 size-4" /></>}</Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t border-slate-100 bg-slate-50/70 py-5 text-sm text-slate-600"><Link href="/login" className="inline-flex items-center font-medium text-primary hover:underline"><ArrowLeft className="mr-1 size-4" />Back to sign in</Link></CardFooter>
      </Card>
    </main>
  );
}
