
"use client";

import { useState, useEffect } from "react";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, setDoc, Timestamp, collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, ArrowRight, Loader2, GraduationCap, Briefcase, Clock, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [confirmPassphrase, setConfirmPassphrase] = useState("");
  const [role, setRole] = useState<"student" | "staff">("student");
  const [loading, setLoading] = useState(false);
  const [isPendingApproval, setIsPendingApproval] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  // Redirect if already logged in and active
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    if (passphrase !== confirmPassphrase) {
      toast({
        variant: "destructive",
        title: "Sync Error",
        description: "Security passphrases do not match.",
      });
      return;
    }

    if (passphrase.length < 6) {
      toast({
        variant: "destructive",
        title: "Complexity Error",
        description: "Passphrase must be at least 6 characters.",
      });
      return;
    }

    setLoading(true);
    try {
      // 1. Check Username Uniqueness
      const usernameClean = username.trim().toLowerCase();
      const usernameQuery = query(collection(db, "users"), where("username", "==", usernameClean));
      const usernameSnap = await getDocs(usernameQuery);
      
      if (!usernameSnap.empty) {
        throw new Error("Username already registered in terminal registry.");
      }

      // 2. Create Firebase Auth Account (using passphrase as password)
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), passphrase);
      const newUser = userCredential.user;

      // 3. Provision Dossier in Firestore (Inactive by Default)
      await setDoc(doc(db, "users", newUser.uid), {
        uid: newUser.uid,
        id: newUser.uid,
        username: usernameClean,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phoneNumber: phoneNumber.trim(),
        passphrase: passphrase, // SAVED TO DATABASE
        role: role, 
        isActive: false, // MANDATORY: Awaiting Admin Approval
        createdAt: Timestamp.now(),
        permissions: {
          showCRM: role === 'staff',
          showPOF: false,
          showAnalytics: false,
          canAdd: false,
          canEdit: false,
          canDelete: false,
          canViewAllData: role === 'staff'
        }
      });

      // 4. Force Sign Out (since they aren't active yet)
      await signOut(auth);

      setIsPendingApproval(true);
      toast({
        title: "Access Request Transmitted",
        description: "Your dossier is now awaiting administrative verification.",
      });
      
    } catch (error: any) {
      console.error("Signup Failure:", error);
      toast({
        variant: "destructive",
        title: "Provisioning Failed",
        description: error.message || "Could not establish access node.",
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
            <CardTitle className="text-2xl font-bold text-slate-900">Awaiting Authorization</CardTitle>
            <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest">Your access request has been logged</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Welcome, <span className="font-bold text-slate-900">{name}</span>. Your {role} dossier has been transmitted to the BSIHub Security Terminal.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-[10px] font-black uppercase text-slate-400">Next Steps</p>
              <p className="text-xs text-slate-500 mt-1">An administrator will review your credentials and activate your account. You will be able to sign in once authorized.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full h-12 font-black uppercase tracking-widest bg-primary">
              <Link href="/login">Return to Login</Link>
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
            <CardTitle className="text-3xl font-bold text-slate-900">Provision Access</CardTitle>
            <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest">Establish your identity in the BSIhub Terminal</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="student" className="w-full mb-8" onValueChange={(v) => setRole(v as any)}>
            <TabsList className="grid w-full grid-cols-2 h-14 bg-slate-100 p-1.5 rounded-xl">
              <TabsTrigger value="student" className="rounded-lg gap-2 font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <GraduationCap className="w-4 h-4" />
                Student Portal
              </TabsTrigger>
              <TabsTrigger value="staff" className="rounded-lg gap-2 font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Briefcase className="w-4 h-4" />
                Staff Terminal
              </TabsTrigger>
            </TabsList>
            
            <div className="mt-6 p-4 rounded-xl border border-dashed border-primary/20 bg-primary/5 text-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary">
                {role === 'student' ? 'Authorized Application Node' : 'Operational Counselor Terminal'}
              </p>
            </div>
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
                disabled={loading}
                className="h-12 border-slate-200"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest">Terminal Username</Label>
                <Input 
                  id="username" 
                  placeholder="jdoe88" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
                  required
                  disabled={loading}
                  className="h-12 border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest">Phone Contact</Label>
                <Input 
                  id="phone" 
                  placeholder="+234..." 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  disabled={loading}
                  className="h-12 border-slate-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="user@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="h-12 border-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="passphrase" className="text-[10px] font-black uppercase tracking-widest">Security Passphrase</Label>
                <Input 
                  id="passphrase" 
                  type="password" 
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  required
                  disabled={loading}
                  className="h-12 border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassphrase" className="text-[10px] font-black uppercase tracking-widest">Confirm Passphrase</Label>
                <Input 
                  id="confirmPassphrase" 
                  type="password" 
                  value={confirmPassphrase}
                  onChange={(e) => setConfirmPassphrase(e.target.value)}
                  required
                  disabled={loading}
                  className="h-12 border-slate-200"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className={cn(
                "w-full h-14 text-sm font-black uppercase tracking-widest transition-all shadow-lg",
                role === 'staff' ? "bg-slate-900 hover:bg-slate-800" : "bg-primary hover:bg-primary/90"
              )}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                  Provisioning Node...
                </>
              ) : (
                <>
                  Establish Access Node
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-xs text-slate-500 font-medium">
            Already authorized?{" "}
            <Link href="/login" className="text-primary font-bold hover:underline">
              Initiate Session
            </Link>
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
