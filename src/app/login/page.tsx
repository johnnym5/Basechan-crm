"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs, doc, updateDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Loader2, Key, ShieldCheck, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { isRateLimited } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { UserProfile } from "@/lib/types";

/**
 * BSIhub Login Center
 */
export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [accessRequested, setAccessRequested] = useState(false);
  const [grantDetected, setGrantDetected] = useState(false);
  const [targetUser, setTargetUser] = useState<UserProfile | null>(null);
  
  const router = useRouter();
  const { toast } = useToast();
  const { profile, loading: authLoading, login } = useAuth();

  useEffect(() => {
    if (!authLoading && profile) {
      router.push("/dashboard");
    }
  }, [profile, authLoading, router]);

  useEffect(() => {
    if (!targetUser?.uid) return;

    const unsub = onSnapshot(doc(db, "users", targetUser.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        const wasGranted = data.emergencyAccessGranted || false;
        
        if (wasGranted && !grantDetected && !loading) {
          setGrantDetected(true);
          toast({
            title: "Recovery Active",
            description: "Access authorized. Logging you in...",
          });
          executeLogin(data, true);
        }
        
        setAccessRequested(data.emergencyAccessRequested || false);
      }
    });

    return () => unsub();
  }, [targetUser?.uid, grantDetected, loading]);

  const checkAccessStatus = async () => {
    const val = username.trim().toLowerCase();
    if (!val) return;

    const q = query(collection(db, "users"), where("username", "==", val));
    const snap = await getDocs(q);
    
    if (!snap.empty) {
      const data = snap.docs[0].data() as UserProfile;
      setTargetUser(data);
      setAccessRequested(data.emergencyAccessRequested || false);
    } else {
      setTargetUser(null);
      setAccessRequested(false);
    }
  };

  const executeLogin = async (userData: UserProfile, isBypass = false) => {
    setLoading(true);
    try {
      if (isBypass) {
        await updateDoc(doc(db, "users", userData.uid), {
          emergencyAccessGranted: false,
          emergencyAccessRequested: false,
          updatedAt: Date.now()
        });
      }

      login(userData);
      
      toast({
        title: "Access Authorized",
        description: `Welcome back, ${userData.name}.`,
      });
      
      router.push("/dashboard");
    } catch (error: any) {
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Login Error",
        description: "Could not start session. Please try again.",
      });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (isRateLimited('login_attempt', 10, 60000)) {
      toast({ variant: "destructive", title: "Access Locked", description: "Too many attempts. Please wait a moment." });
      return;
    }

    setLoading(true);
    try {
      const usernameClean = username.trim().toLowerCase();
      const q = query(collection(db, "users"), where("username", "==", usernameClean));
      const snap = await getDocs(q);

      if (snap.empty) throw new Error("User not found.");

      const userData = snap.docs[0].data() as UserProfile;

      if (userData.passphrase?.trim() !== password.trim()) {
        throw new Error("Invalid password.");
      }

      if (!userData.isActive) {
        throw new Error("Account inactive. Please contact an admin.");
      }

      await executeLogin(userData);
    } catch (error: any) {
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  const handleRequestAccess = async () => {
    if (!username.trim() || loading) return;
    setLoading(true);
    try {
      const usernameClean = username.trim().toLowerCase();
      const q = query(collection(db, "users"), where("username", "==", usernameClean));
      const snap = await getDocs(q);

      if (snap.empty) throw new Error("Username unknown.");

      const userDoc = snap.docs[0];
      await updateDoc(doc(db, "users", userDoc.id), {
        emergencyAccessRequested: true,
        updatedAt: Date.now()
      });

      setAccessRequested(true);
      toast({
        title: "Request Sent",
        description: "Admin has been notified. Waiting for approval...",
      });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] p-4">
      <Card className="w-full max-w-md shadow-2xl border-none overflow-hidden">
        <div className="h-1.5 bg-primary"></div>
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
            <Building2 className="text-white w-10 h-10" />
          </div>
          <div>
            <CardTitle className="text-3xl font-black tracking-tighter text-slate-900 uppercase">BSIhub CRM</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Authorized Access Only</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest flex justify-between">
                Username
                {grantDetected && <Badge className="bg-green-500 text-white animate-pulse text-[8px] h-4">Access Authorized</Badge>}
              </Label>
              <Input 
                id="username" 
                placeholder="Registry ID" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onBlur={checkAccessStatus}
                required
                disabled={loading}
                className="h-12 border-slate-200"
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
                    className="text-[9px] font-black text-primary uppercase hover:underline disabled:opacity-50"
                  >
                    {accessRequested ? "Waiting for Admin..." : "Forgot Password?"}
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
                  className="h-12 border-slate-200"
                />
              </div>
            ) : (
              <div className="p-4 bg-green-50 rounded-xl border border-green-100 flex gap-3 animate-in fade-in zoom-in-95">
                <Key className="w-5 h-5 text-green-600 shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase text-green-900">Admin Bypass Active</p>
                  <p className="text-[9px] font-bold text-green-700 uppercase mt-0.5">Logging you in now.</p>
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
                  <span>Logging in...</span>
                </div>
              ) : grantDetected ? (
                "Finalizing..."
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center border-t bg-slate-50/50 p-6">
          <p className="text-xs text-slate-500 font-medium">
            New here?{" "}
            <Link href="/signup" className="text-primary font-black hover:underline">Request Account</Link>
          </p>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">
            BSIhub Security Protected
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}