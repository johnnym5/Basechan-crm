"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { doc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Loader2, GraduationCap, Clock, Handshake, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [organisationName, setOrganisationName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"student" | "agent">("student");
  const [loading, setLoading] = useState(false);
  const [isPendingApproval, setIsPendingApproval] = useState(false);
  
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const logoData = PlaceHolderImages.find(img => img.id === 'app-logo');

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
      const usernameQuery = query(collection(db, "users"), where("username", "==", usernameClean));
      const usernameSnap = await getDocs(usernameQuery);
      if (!usernameSnap.empty) throw new Error("Username already registered in registry.");

      const userCredential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const uid = userCredential.user.uid;

      const userData: any = {
        uid: uid, 
        id: uid, 
        username: usernameClean, 
        fullName: name.trim(),
        name: name.trim(), 
        email: email.trim().toLowerCase(), 
        phoneNumber: phoneNumber.trim(),
        role: role,
        status: 'Pending', 
        isActive: false, 
        agencyId: 'BSI_GLOBAL_DEFAULT', 
        createdAt: Date.now(), 
        updatedAt: Date.now(),
      };

      if (role === 'agent') {
        userData.organisationName = organisationName.trim();
      }

      await setDoc(doc(db, "users", uid), userData);
      setIsPendingApproval(true);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Denied", description: error.message || "Signup failed." });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  if (isPendingApproval) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md shadow-2xl border-none text-center">
          <CardHeader className="space-y-4">
            <div className="mx-auto w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mb-2">
              <Clock className="w-10 h-10 text-amber-600 animate-pulse" />
            </div>
            <CardTitle className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Awaiting Activation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 font-medium">Welcome to the registry, <span className="font-bold text-slate-900">{name}</span>. Your dossier is awaiting authorization.</p>
          </CardContent>
          <CardFooter><Button asChild className="w-full h-12 font-black uppercase tracking-widest bg-primary"><Link href="/login">Return to Terminal</Link></Button></CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-lg shadow-2xl border-none">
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
          <CardTitle className="text-3xl font-black tracking-tighter text-slate-900 uppercase">basechan crm</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="student" className="w-full mb-8" onValueChange={(v) => setRole(v as any)}>
            <TabsList className="grid w-full grid-cols-2 h-14 bg-slate-100 p-1.5 rounded-xl">
              <TabsTrigger value="student" className="rounded-lg gap-2 font-black uppercase text-[9px] tracking-widest"><GraduationCap className="w-3.5 h-3.5" />Student</TabsTrigger>
              <TabsTrigger value="agent" className="rounded-lg gap-2 font-black uppercase text-[9px] tracking-widest"><Handshake className="w-3.5 h-3.5" />Partner</TabsTrigger>
            </TabsList>
          </Tabs>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Full Legal Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required className="h-12 border-slate-200 font-bold" />
            </div>

            {role === 'agent' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Organisation or Partner Name</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    value={organisationName} 
                    onChange={(e) => setOrganisationName(e.target.value)} 
                    required 
                    className="h-12 pl-10 border-primary/20 bg-primary/5 font-bold" 
                    placeholder="Enter agency or company name"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Username</Label>
                <Input value={username} onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))} required className="h-12 border-slate-200 font-mono" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Phone</Label>
                <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required className="h-12 border-slate-200 font-bold" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Email (Auth Key)</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12 border-slate-200 font-bold" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Passphrase</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-12 border-slate-200" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Confirm</Label>
                <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="h-12 border-slate-200" />
              </div>
            </div>
            <Button type="submit" className="w-full h-14 text-sm font-black uppercase tracking-widest bg-primary" disabled={loading}>
              {loading ? <Loader2 className="mr-2 w-5 h-5 animate-spin" /> : <>Submit Dossier<ArrowRight className="ml-2 w-5 h-5" /></>}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-center"><p className="text-xs text-slate-500 w-full">Already registered? <Link href="/login" className="text-primary font-bold hover:underline">Sign In</Link></p></CardFooter>
      </Card>
    </div>
  );
}