"use client";

import { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, ArrowRight, Loader2, ShieldCheck, GraduationCap, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { isRateLimited, sanitizeString } from "@/lib/utils";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  // Redirect if already logged in and active
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    // Rate Limit Login Attempts
    if (isRateLimited('login_attempt', 5, 60000)) {
      toast({
        variant: "destructive",
        title: "Access Throttled",
        description: "Too many login attempts. Node locked for 60 seconds.",
      });
      return;
    }

    setLoading(true);
    try {
      // 1. Resolve Username to Email & Verify Password via Registry
      const usernameClean = sanitizeString(username).toLowerCase();
      const q = query(collection(db, "users"), where("username", "==", usernameClean));
      const snap = await getDocs(q);

      if (snap.empty) {
        throw new Error("Terminal identity not found. Verify username.");
      }

      const userData = snap.docs[0].data();
      
      // PASSWORD VERIFICATION PROTOCOL (Using 'passphrase' property in DB)
      if (userData.passphrase !== password) {
        throw new Error("Invalid security password. Access denied.");
      }

      const email = userData.email;

      // 2. Authenticate via Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // 3. SECONDARY SECURITY CHECK: Is account active?
      const profileRef = doc(db, "users", userCredential.user.uid);
      const profileSnap = await getDoc(profileRef);
      
      if (!profileSnap.exists() || !profileSnap.data().isActive) {
        await signOut(auth); // Revoke session immediately
        throw new Error("Account pending authorization. Please contact your administrator.");
      }
      
      toast({
        title: "Access Authorized",
        description: `Session initiated for ${userData.name}. Welcome to BSIhub.`,
      });
      
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Login Failure:", error);
      let message = "Invalid credentials or terminal error.";
      
      if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        message = "Incorrect security credentials.";
      } else if (error.message) {
        message = error.message;
      }

      toast({
        variant: "destructive",
        title: "Authorization Denied",
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-2xl border-none">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
            <Building2 className="text-primary-foreground w-10 h-10" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold text-slate-900">Initiate Session</CardTitle>
            <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest">Authorized Student & Personnel Access Node</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-3 rounded-xl bg-slate-50 border flex flex-col items-center gap-1.5 opacity-60">
              <GraduationCap className="w-5 h-5 text-primary" />
              <span className="text-[8px] font-black uppercase tracking-widest">Student Portal</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border flex flex-col items-center gap-1.5 opacity-60">
              <ShieldCheck className="w-5 h-5 text-slate-900" />
              <span className="text-[8px] font-black uppercase tracking-widest">Staff Terminal</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest">Terminal Username</Label>
              <Input 
                id="username" 
                type="text" 
                placeholder="Enter authorized username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
                className="h-12 border-slate-200 focus:ring-primary font-medium"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest">Security Password</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="h-12 border-slate-200 focus:ring-primary font-medium"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-14 text-sm font-black uppercase tracking-widest bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Enter BSIhub Node
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-xs text-slate-500 font-medium">
            New personnel or student?{" "}
            <Link href="/signup" className="text-primary font-bold hover:underline">
              Request Access
            </Link>
          </p>
          <div className="pt-4 border-t w-full">
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">
              Authorized Agency Access Only • Terminal v1.0
            </p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
