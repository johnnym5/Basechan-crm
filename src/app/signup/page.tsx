
"use client";

import { useState, useEffect } from "react";
import { doc, setDoc, Timestamp, collection, query, where, getDocs } from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, ArrowRight, Loader2, GraduationCap, Briefcase, Clock, Handshake, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"student" | "staff" | "agent">("student");
  const [loading, setLoading] = useState(false);
  const [isPendingApproval, setIsPendingApproval] = useState(false);
  
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Protocol Fault", description: "Passwords do not match." });
      return;
    }

    setLoading(true);
    try {
      const usernameClean = username.trim().toLowerCase();
      
      // 1. Check Username Availability
      const usernameQuery = query(collection(db, "users"), where("username", "==", usernameClean));
      const usernameSnap = await getDocs(usernameQuery);
      if (!usernameSnap.empty) throw new Error("Username already registered in registry.");

      // 2. Create Firebase Auth Account
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const uid = userCredential.user.uid;

      // 3. Establish Firestore Profile Registry
      await setDoc(doc(db, "users", uid), {
        uid: uid,
        id: uid,
        username: usernameClean,
        fullName: name.trim(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phoneNumber: phoneNumber.trim(),
        role: role === 'staff' ? 'counselor' : role, 
        status: 'Pending', 
        isActive: false, 
        agencyId: 'BSI_GLOBAL_DEFAULT',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      setIsPendingApproval(true);
      toast({
        title: "Dossier Registered",
        description: "Account established. Awaiting administrative activation.",
      });
      
    } catch (error: any) {
      console.error("Signup Failure:", error);
      toast({
        variant: "destructive",
        title: "Registration Denied",
        description: error.message || "Credential ingestion failed.",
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

  if (isPendingApproval) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md shadow-2xl border-none text-center">
          <CardHeader className="space-y-4">
            <div className="mx-auto w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mb-2">
              <Clock className="w-10 h-10 text-amber-600 animate-pulse" />
            </div>
            <CardTitle className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Awaiting Activation</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Dossier ingestion complete</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              Welcome to the registry, <span className="font-bold text-slate-900">{name}</span>. Your {role} account is now awaiting personnel authorization.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-[10px] font-black uppercase text-slate-400">Next Protocol</p>
              <p className="text-xs text-slate-500 mt-1 font-bold">Admin verification usually occurs within 12 business hours.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full h-12 font-black uppercase tracking-widest bg-primary">
              <Link href="/login">Return to Terminal</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-lg shadow-2xl border-none">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
            <Building2 className="text-primary-foreground w-10 h-10" />
          </div>
          <div>
            <CardTitle className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Request Access</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Register Profile in BSIhub Registry</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="student" className="w-full mb-8" onValueChange={(v) => setRole(v as any)}>
            <TabsList className="grid w-full grid-cols-3 h-14 bg-slate-100 p-1.5 rounded-xl">
              <TabsTrigger value="student" className="rounded-lg gap-2 font-black uppercase text-[9px] tracking-widest">
                <GraduationCap className="w-3.5 h-3.5" />
                Student
              </TabsTrigger>
              <TabsTrigger value="staff" className="rounded-lg gap-2 font-black uppercase text-[9px] tracking-widest">
                <Briefcase className="w-3.5 h-3.5" />
                Staff
              </TabsTrigger>
              <TabsTrigger value="agent" className="rounded-lg gap-2 font-black uppercase text-[9px] tracking-widest">
                <Handshake className="w-3.5 h-3.5" />
                Partner
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest">Full Legal Name</Label>
              <Input 
                id="name" 
                placeholder="John Doe" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-12 border-slate-200 font-bold"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest">Target Username</Label>
                <Input 
                  id="username" 
                  placeholder="jdoe88" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
                  required
                  className="h-12 border-slate-200 font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest">Contact Number</Label>
                <Input 
                  id="phone" 
                  placeholder="+234..." 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  className="h-12 border-slate-200 font-bold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest">Email (Auth Key)</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="user@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 border-slate-200 font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest">Auth Passphrase</Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-[10px] font-black uppercase tracking-widest">Confirm Passphrase</Label>
                <Input 
                  id="confirmPassword" 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="h-12 border-slate-200"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 text-sm font-black uppercase tracking-widest bg-primary shadow-lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Submit Dossier
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-xs text-slate-500 font-medium">
            Already registered? <Link href="/login" className="text-primary font-bold hover:underline">Sign In</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
