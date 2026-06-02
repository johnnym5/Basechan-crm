"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { collection, query, where, getDocs } from "firebase/firestore";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { isRateLimited } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [userFound, setUserFound] = useState<any>(null);
  
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile, loading: authLoading, isSuperAdmin } = useAuth();
  const logoData = PlaceHolderImages.find(img => img.id === 'app-logo');

  useEffect(() => {
    if (!authLoading && user && !user.isAnonymous) {
      const isAuthorized = !!profile || isSuperAdmin;
      if (isAuthorized) {
        router.replace("/dashboard");
      }
    }
  }, [user, profile, authLoading, isSuperAdmin, router]);

  const checkUserStatus = async () => {
    const val = identifier.trim().toLowerCase();
    if (!val) return;
    const isEmail = val.includes('@');
    const field = isEmail ? 'email' : 'username';
    try {
      const q = query(collection(db, "users"), where(field, "==", val));
      const snap = await getDocs(q);
      if (!snap.empty) setUserFound(snap.docs[0].data());
      else setUserFound(null);
    } catch (e) {
      console.warn("Registry lookup check postponed.");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (isRateLimited('login_attempt', 10, 60000)) {
      toast({ variant: "destructive", title: "Access Throttled", description: "Too many attempts. Please wait." });
      return;
    }
    setLoading(true);
    try {
      let emailToUse = identifier.trim().toLowerCase();
      if (!emailToUse.includes('@')) {
        const q = query(collection(db, "users"), where("username", "==", emailToUse));
        const snap = await getDocs(q);
        if (snap.empty) throw new Error("Username not identified in registry.");
        emailToUse = snap.docs[0].data().email;
      }
      await signInWithEmailAndPassword(auth, emailToUse, password);
    } catch (error: any) {
      setLoading(false);
      toast({ variant: "destructive", title: "Entry Denied", description: error.message || "Invalid credentials." });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] p-4">
      <Card className="w-full max-w-md shadow-2xl border-none overflow-hidden">
        <div className="h-1.5 bg-primary"></div>
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-32 h-16 flex items-center justify-center">
            {logoData && (
              <Image 
                src={logoData.imageUrl} 
                alt="Basechan Logo" 
                width={128} 
                height={64} 
                className="object-contain"
                data-ai-hint={logoData.imageHint}
              />
            )}
          </div>
          <div>
            <CardTitle className="text-3xl font-black tracking-tighter text-slate-900 uppercase">basechan crm</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Authorized Entry Only</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-[10px] font-black uppercase tracking-widest flex justify-between">
                Username or Email
                {userFound && <Badge className="bg-green-100 text-green-700 border-none text-[8px] h-4">ID Verified</Badge>}
              </Label>
              <Input id="identifier" placeholder="Registry ID" value={identifier} onChange={(e) => setIdentifier(e.target.value)} onBlur={checkUserStatus} required disabled={loading} className="h-12 border-slate-200 font-bold" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest">Password</Label>
              </div>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} className="h-12 border-slate-200" />
            </div>
            <Button type="submit" className="w-full h-14 font-black uppercase tracking-widest shadow-lg bg-primary" disabled={loading}>
              {loading ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : "Sign In"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center border-t bg-slate-50/50 p-6">
          <p className="text-xs text-slate-500 font-medium">Don't have an account? <Link href="/signup" className="text-primary font-bold hover:underline">Request Access</Link></p>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">basechan crm Protected</p>
        </CardFooter>
      </Card>
    </div>
  );
}