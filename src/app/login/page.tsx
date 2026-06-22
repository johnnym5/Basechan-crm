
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
import { Loader2, ShieldCheck, Building2, UserCircle, Handshake, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { isRateLimited } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [userFound, setUserFound] = useState<any>(null);
  const [hasError, setHasError] = useState(false);
  
  // Multi-step Login State
  const [loginStep, setLoginStep] = useState<"role" | "org" | "credentials">("role");
  const [selectedRole, setSelectedRole] = useState<"staff" | "student" | "partner" | null>(null);
  const [selectedOrg, setSelectedOrg] = useState<string>("");
  const [availableOrgs, setAvailableOrgs] = useState<string[]>([]);
  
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

  // Fetch unique organizations for partner login
  useEffect(() => {
    const fetchOrgs = async () => {
      if (selectedRole === 'partner') {
        setLoading(true);
        try {
          const q = query(collection(db, "users"), where("role", "in", ["agent", "sub-agent"]));
          const snap = await getDocs(q);
          const orgs = Array.from(new Set(snap.docs.map(d => d.data().organisationName).filter(Boolean))) as string[];
          setAvailableOrgs(orgs);
        } catch (e) {
          console.error("Org fetch fault:", e);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchOrgs();
  }, [selectedRole]);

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
      
      // Clinical Role & Org Verification
      const field = emailToUse.includes('@') ? 'email' : 'username';
      const q = query(collection(db, "users"), where(field, "==", emailToUse));
      const snap = await getDocs(q);
      
      if (snap.empty) throw new Error("Registry ID not identified.");
      
      const userData = snap.docs[0].data();
      emailToUse = userData.email;

      // Ensure user matches the path they selected
      const userRole = userData.role;
      if (selectedRole === 'staff' && !['admin', 'superadmin', 'counselor', 'operations', 'finance'].includes(userRole)) {
        throw new Error("Profile mismatch: Staff entry path required.");
      }
      if (selectedRole === 'student' && userRole !== 'student') {
        throw new Error("Profile mismatch: Student entry path required.");
      }
      if (selectedRole === 'partner') {
        if (!['agent', 'sub-agent'].includes(userRole)) throw new Error("Profile mismatch: Partner entry path required.");
        if (userData.organisationName !== selectedOrg) throw new Error("Organization protocol mismatch.");
      }

      await signInWithEmailAndPassword(auth, emailToUse, password);
    } catch (error: any) {
      setLoading(false);
      setHasError(true);
      toast({ variant: "destructive", title: "Entry Denied", description: "Wrong input or password" });
    }
  };

  const handleRoleSelect = (role: "staff" | "student" | "partner") => {
    setSelectedRole(role);
    if (role === 'partner') setLoginStep("org");
    else setLoginStep("credentials");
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
      <Card className="w-full max-w-md shadow-2xl border-none overflow-hidden animate-in fade-in zoom-in-95 duration-500">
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
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">
              {loginStep === 'role' ? 'Select Entry Protocol' : 'Authorized Verification'}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          {loginStep === 'role' && (
            <div className="grid grid-cols-1 gap-3 animate-in slide-in-from-bottom-2">
              {[
                { id: 'staff', label: 'Agency Staff', icon: ShieldCheck, desc: 'Personnel & Admins' },
                { id: 'student', label: 'Student Portal', icon: UserCircle, desc: 'Application Tracking' },
                { id: 'partner', label: 'Recruitment Partner', icon: Handshake, desc: 'External Agencies' },
              ].map((role) => (
                <button
                  key={role.id}
                  onClick={() => handleRoleSelect(role.id as any)}
                  className="flex items-center gap-4 p-4 rounded-2xl border-2 border-transparent bg-slate-50 hover:bg-primary hover:text-white transition-all group text-left"
                >
                  <div className="size-12 rounded-xl bg-white flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <role.icon className="size-6" />
                  </div>
                  <div className="flex-1">
                    <p className="font-black uppercase text-xs tracking-tight">{role.label}</p>
                    <p className="text-[10px] font-bold opacity-60 uppercase">{role.desc}</p>
                  </div>
                  <ArrowRight className="size-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          )}

          {loginStep === 'org' && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Select Authorized Organization</Label>
                  <Select onValueChange={setSelectedOrg} value={selectedOrg}>
                     <SelectTrigger className="h-14 font-black uppercase text-[10px] border-slate-200">
                        <SelectValue placeholder="Choose Organization..." />
                     </SelectTrigger>
                     <SelectContent>
                        {availableOrgs.map(org => (
                           <SelectItem key={org} value={org} className="text-[10px] font-black uppercase">{org}</SelectItem>
                        ))}
                     </SelectContent>
                  </Select>
               </div>
               <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setLoginStep("role")} className="h-12 px-4 uppercase font-black text-[10px]">
                     <ArrowLeft className="size-4 mr-2" /> Back
                  </Button>
                  <Button 
                    disabled={!selectedOrg || loading} 
                    onClick={() => setLoginStep("credentials")}
                    className="flex-1 h-12 uppercase font-black text-[10px] tracking-widest shadow-lg"
                  >
                    Proceed to Verify
                  </Button>
               </div>
            </div>
          )}

          {loginStep === 'credentials' && (
            <form onSubmit={handleLogin} className="space-y-5 animate-in slide-in-from-right-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/10">
                 <div className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-primary" />
                    <span className="text-[10px] font-black uppercase text-primary">Protocol: {selectedRole?.toUpperCase()}</span>
                 </div>
                 {selectedOrg && <Badge className="text-[8px] font-black bg-primary uppercase h-4">{selectedOrg}</Badge>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="identifier" className="text-[10px] font-black uppercase tracking-widest flex justify-between">
                  Username or Email
                  {userFound && <Badge className="bg-green-100 text-green-700 border-none text-[8px] h-4">ID Verified</Badge>}
                </Label>
                <Input 
                  id="identifier" 
                  placeholder="Registry ID" 
                  value={identifier} 
                  onChange={(e) => { setIdentifier(e.target.value); setHasError(false); }} 
                  onBlur={checkUserStatus} 
                  required 
                  disabled={loading} 
                  className={cn("h-12 border-slate-200 font-bold transition-all", hasError && "wrong-input-pulse border-red-500 bg-red-50/10")} 
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest">Password</Label>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={(e) => { setPassword(e.target.value); setHasError(false); }} 
                  required 
                  disabled={loading} 
                  className={cn("h-12 border-slate-200 transition-all", hasError && "wrong-input-pulse border-red-500 bg-red-50/10")} 
                />
              </div>

              {hasError && (
                <div className="text-[10px] font-black text-red-500 uppercase tracking-widest text-center py-2 px-3 bg-red-50 rounded-xl border border-red-100 animate-pulse">
                  Wrong input or password
                </div>
              )}
              
              <div className="flex gap-2 pt-2">
                 <Button type="button" variant="ghost" onClick={() => setLoginStep(selectedRole === 'partner' ? 'org' : 'role')} className="h-14 px-4 uppercase font-black text-[10px]">
                    <ArrowLeft className="size-4" />
                 </Button>
                 <Button type="submit" className="flex-1 h-14 font-black uppercase tracking-widest shadow-lg bg-primary" disabled={loading}>
                   {loading ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : "Authorize Entry"}
                 </Button>
              </div>
            </form>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-4 text-center border-t bg-slate-50/50 p-6">
          <p className="text-xs text-slate-500 font-medium">Don't have an account? <Link href="/signup" className="text-primary font-bold hover:underline">Request Access</Link></p>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">basechan crm Secure Portal</p>
        </CardFooter>
      </Card>
    </div>
  );
}
