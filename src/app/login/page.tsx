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
 * BSIHub Login Terminal
 * Hardened manual identity system with One-Time Bypass Consumption.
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

  // Redirect if session already established
  useEffect(() => {
    if (!authLoading && profile) {
      router.push("/dashboard");
    }
  }, [profile, authLoading, router]);

  /**
   * Emergency Bypass Listener
   * Detects real-time administrative authorization for access recovery.
   */
  useEffect(() => {
    if (!targetUser?.uid) return;

    const unsub = onSnapshot(doc(db, "users", targetUser.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        const wasGranted = data.emergencyAccessGranted || false;
        
        if (wasGranted && !grantDetected && !loading) {
          setGrantDetected(true);
          toast({
            title: "Recovery Node Active",
            description: "Bypass authorized. Initiating automated recovery login...",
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
        // ONE-TIME CONSUMPTION: Wipe the bypass flags immediately upon use to prevent persistence
        await updateDoc(doc(db, "users", userData.uid), {
          emergencyAccessGranted: false,
          emergencyAccessRequested: false,
          updatedAt: Date.now()
        });
      }

      login(userData);
      
      toast({
        title: isBypass ? "Recovery Successful" : "Access Authorized",
        description: `Node ${userData.name} synchronized with terminal.`,
      });
      
      router.push("/dashboard");
    } catch (error: any) {
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Session Error",
        description: "Could not establish identity link.",
      });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    // Throttle attempts to prevent brute-force anomalies
    if (isRateLimited('login_attempt', 10, 60000)) {
      toast({ variant: "destructive", title: "Node Locked", description: "Too many failed attempts. Security cooldown active." });
      return;
    }

    setLoading(true);
    try {
      const usernameClean = username.trim().toLowerCase();
      const q = query(collection(db, "users"), where("username", "==", usernameClean));
      const snap = await getDocs(q);

      if (snap.empty) throw new Error("Identity not found in agency registry.");

      const userData = snap.docs[0].data() as UserProfile;

      // Resilience: Case-sensitive password check, but resilient to leading/trailing spaces
      if (userData.passphrase?.trim() !== password.trim()) {
        throw new Error("Security passphrase mismatch. Unauthorized access.");
      }

      if (!userData.isActive) {
        throw new Error("Dossier deactivated. Contact an administrator.");
      }

      await executeLogin(userData);
    } catch (error: any) {
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Authorization Failed",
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

      if (snap.empty) throw new Error("Identity unknown. Sign up to register.");

      const userDoc = snap.docs[0];
      await updateDoc(doc(db, "users", userDoc.id), {
        emergencyAccessRequested: true,
        updatedAt: Date.now()
      });

      setAccessRequested(true);
      toast({
        title: "Request Transmitted",
        description: "Agency Admin notified. Listening for bypass authorization...",
      });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Request Failed", description: error.message });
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
            <CardTitle className="text-3xl font-black tracking-tighter text-slate-900 uppercase">BSIhub Terminal</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Authorized Access Node Only</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest flex justify-between">
                Username
                {grantDetected && <Badge className="bg-green-500 text-white animate-pulse text-[8px] h-4">Recovery Authorized</Badge>}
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
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest">Passphrase</Label>
                  <button 
                    type="button"
                    onClick={handleRequestAccess}
                    disabled={accessRequested || !username}
                    className="text-[9px] font-black text-primary uppercase hover:underline disabled:opacity-50"
                  >
                    {accessRequested ? "LISTENING FOR BYPASS..." : "Request Bypass?"}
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
                  <p className="text-[10px] font-black uppercase text-green-900">Emergency Bypass Active</p>
                  <p className="text-[9px] font-bold text-green-700 uppercase mt-0.5">Admin authorized single-use recovery. Initiating...</p>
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
                  <span>SYNCHRONIZING...</span>
                </div>
              ) : grantDetected ? (
                "INITIATE RECOVERY"
              ) : (
                "AUTHORIZE ENTRY"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center border-t bg-slate-50/50 p-6">
          <p className="text-xs text-slate-500 font-medium">
            New personnel?{" "}
            <Link href="/signup" className="text-primary font-black hover:underline">Request Identity</Link>
          </p>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">
            BSIhub Terminal Security Protocols Active
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
