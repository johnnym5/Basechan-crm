
"use client";

import { useState, useEffect } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      // 1. Resolve Username to Email via Registry
      const usernameClean = username.trim().toLowerCase();
      const q = query(collection(db, "users"), where("username", "==", usernameClean));
      const snap = await getDocs(q);

      if (snap.empty) {
        throw new Error("Terminal identity not found. Verify username.");
      }

      const userData = snap.docs[0].data();
      const email = userData.email;

      // 2. Authenticate via Firebase Auth
      await signInWithEmailAndPassword(auth, email, password);
      
      toast({
        title: "Access Authorized",
        description: `Welcome back to the terminal, ${userData.name || username}.`,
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
            <CardTitle className="text-3xl font-bold text-slate-900">BSIhub</CardTitle>
            <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest">Basechan International Agency Terminal</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Terminal Username</Label>
              <Input 
                id="username" 
                type="text" 
                placeholder="Enter authorized username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
                className="h-12 border-slate-200 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Security Password</Label>
              </div>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="h-12 border-slate-200 focus:ring-primary"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-12 text-sm font-black uppercase tracking-widest bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Initiate Session
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-xs text-slate-500 font-medium">
            New personnel?{" "}
            <Link href="/signup" className="text-primary font-bold hover:underline">
              Request Access Node
            </Link>
          </p>
          <div className="pt-4 border-t w-full">
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">
              Authorized Agency Personnel Only
            </p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
