"use client";

import { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, query, where, getDocs, doc, getDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Loader2, Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { isRateLimited, sanitizeString } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

/**
 * BSIHub Login Terminal
 * Features high-fidelity identity verification and an active recovery listener for emergency bypass.
 * Hardened for Registry-to-Auth synchronization.
 */
export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [accessRequested, setAccessRequested] = useState(false);
  const [grantDetected, setGrantDetected] = useState(false);
  const [targetUser, setTargetUser] = useState<any>(null);
  
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  // Redirect if already logged in and active
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  /**
   * Active Recovery Listener
   * Monitors the user's dossier in real-time for administrative bypass authorization.
   */
  useEffect(() => {
    if (!targetUser?.id) return;

    const unsub = onSnapshot(doc(db, "users", targetUser.id), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const wasGranted = data.emergencyAccessGranted || false;
        
        // Auto-Login Protocol
        if (wasGranted && !grantDetected && !loading) {
          setGrantDetected(true);
          toast({
            title: "Recovery Node Active",
            description: "Bypass authorization detected. Initiating auto-login...",
          });
          // Trigger automatic login using registry password
          handleLogin(undefined, true);
        }
        
        setAccessRequested(data.emergencyAccessRequested || false);
      }
    });

    return () => unsub();
  }, [targetUser?.id, grantDetected, loading]);

  const checkAccessStatus = async () => {
    if (!username.trim()) return;
    const usernameClean = sanitizeString(username).toLowerCase();
    const q = query(collection(db, "users"), where("username", "==", usernameClean));
    const snap = await getDocs(q);
    
    if (!snap.empty) {
      const data = snap.docs[0].data();
      setTargetUser({ id: snap.docs[0].id, ...data });
      setAccessRequested(data.emergencyAccessRequested || false);
      setGrantDetected(data.emergencyAccessGranted || false);
    } else {
      setTargetUser(null);
      setAccessRequested(false);
      setGrantDetected(false);
    }
  };

  const handleRequestAccess = async () => {
    if (!username.trim() || loading) return;
    setLoading(true);
    try {
      const usernameClean = sanitizeString(username).toLowerCase();
      const q = query(collection(db, "users"), where("username", "==", usernameClean));
      const snap = await getDocs(q);

      if (snap.empty) {
        throw new Error("Identity not found. Ensure account is registered.");
      }

      const userDoc = snap.docs[0];
      await updateDoc(doc(db, "users", userDoc.id), {
        emergencyAccessRequested: true,
        updatedAt: Date.now()
      });

      setAccessRequested(true);
      toast({
        title: "Access Request Transmitted",
        description: "An administrator has been notified. Terminal is now listening for bypass authorization.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Request Failed",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e?: React.FormEvent, bypass = false) => {
    if (e) e.preventDefault();
    if (loading) return;

    if (isRateLimited('login_attempt', 5, 60000)) {
      toast({
        variant: "destructive",
        title: "Access Throttled",
        description: "Too many attempts. Node locked.",
      });
      return;
    }

    setLoading(true);
    try {
      const usernameClean = sanitizeString(username).toLowerCase();
      const q = query(collection(db, "users"), where("username", "==", usernameClean));
      const snap = await getDocs(q);

      if (snap.empty) throw new Error("Terminal identity not found.");

      const userData = snap.docs[0].data();
      const effectivePassword = bypass ? userData.passphrase : password;

      // 1. Registry Passphrase Check (Authority)
      if (!bypass && userData.passphrase !== password) {
        throw new Error("Registry Password mismatch. Unauthorized access.");
      }

      // 2. Auth Node Verification
      try {
        const userCredential = await signInWithEmailAndPassword(auth, userData.email, effectivePassword);
        
        const profileSnap = await getDoc(doc(db, "users", userCredential.user.uid));
        if (!profileSnap.exists() || !profileSnap.data().isActive) {
          await signOut(auth);
          throw new Error("Account pending authorization.");
        }
        
        toast({
          title: bypass ? "Recovery Login Successful" : "Access Authorized",
          description: `Welcome back, ${userData.name}.`,
        });
        
        router.push("/dashboard");
      } catch (authError: any) {
        // Handle Sync Issues (Firestore matches but Auth doesn't)
        if (authError.code === 'auth/invalid-credential' || authError.code === 'auth/wrong-password') {
          throw new Error("Auth Node Out-of-Sync. Your password was changed in the registry but not in the security terminal. Use 'Forgot Password' to resync.");
        } else if (authError.code === 'auth/user-not-found') {
          throw new Error("Auth Node Not Established. Registry entry exists but security node is missing. Please use Request Access to link your identity.");
        } else {
          throw authError;
        }
      }
    } catch (error: any) {
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Authorization Denied",
        description: error.message,
      });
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
            <CardTitle className="text-3xl font-bold text-slate-900">BSIhub Terminal</CardTitle>
            <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest">Authorized Access Node</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest flex justify-between">
                Username
                {grantDetected && (
                  <Badge className="bg-green-500 text-white animate-pulse border-none text-[8px]">Recovery Active</Badge>
                )}
              </Label>
              <Input 
                id="username" 
                placeholder="Enter authorized username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onBlur={checkAccessStatus}
                required
                disabled={loading}
                className="h-12"
              />
            </div>

            {!grantDetected ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest">Password</Label>
                  <button 
                    type="button"
                    onClick={handleRequestAccess}
                    disabled={accessRequested || !username}
                    className="text-[9px] font-black text-primary uppercase hover:underline disabled:opacity-50 disabled:no-underline"
                  >
                    {accessRequested ? "LISTENING FOR APPROVAL..." : "Forgot Password?"}
                  </button>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="h-12"
                />
              </div>
            ) : (
              <div className="p-4 bg-green-50 rounded-xl border border-green-100 flex gap-3 animate-in fade-in zoom-in-95">
                <Key className="w-5 h-5 text-green-600 shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase text-green-900">Emergency Bypass Authorized</p>
                  <p className="text-[9px] font-bold text-green-700 uppercase mt-0.5">Admin has authorized bypass. Re-establishing connection...</p>
                </div>
              </div>
            )}

            <Button 
              type="submit" 
              className={`w-full h-14 font-black uppercase tracking-widest shadow-lg shadow-primary/20 ${
                grantDetected ? "bg-green-600 hover:bg-green-700" : "bg-primary hover:bg-primary/90"
              }`}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin w-5 h-5" />
                  <span>Synchronizing...</span>
                </div>
              ) : grantDetected ? (
                "Initiating Recovery Entry"
              ) : (
                "Enter Node"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-xs text-slate-500 font-medium">
            New personnel?{" "}
            <Link href="/signup" className="text-primary font-bold hover:underline">Request Access</Link>
          </p>
          <div className="pt-4 border-t w-full">
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">
              BSIhub Terminal Security Protocols Active
            </p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
