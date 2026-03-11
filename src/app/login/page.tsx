
"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Custom Registry Lookup: Username-based authentication
      const usernameQuery = query(collection(db, "users"), where("username", "==", username.toLowerCase()));
      const usernameSnap = await getDocs(usernameQuery);

      if (usernameSnap.empty) {
        throw new Error("Dossier not found. Verify username and try again.");
      }

      const staffData = usernameSnap.docs[0].data();
      
      // Verify password stored in DB (Custom Login requirement)
      if (staffData.password !== password) {
        throw new Error("Unauthorized credentials. Verify password.");
      }

      // Establish session via Firebase Auth behind the scenes using the email from DB
      await signInWithEmailAndPassword(auth, staffData.email, password);
      
      toast({
        title: "Session Authorized",
        description: `Welcome back, ${staffData.name || username}.`,
      });
      
      router.push("/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authorization Failed",
        description: error.message || "Invalid terminal credentials.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-2xl border-none">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
            <Building2 className="text-primary-foreground w-10 h-10" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold text-slate-900">BSIhub</CardTitle>
            <CardDescription className="text-slate-500 font-medium">Basechan International Agency ERP</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Terminal Username</Label>
              <Input 
                id="username" 
                type="text" 
                placeholder="Enter your authorized username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Security Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 transition-bsi shadow-lg shadow-primary/25"
              disabled={loading}
            >
              {loading ? "Authorizing..." : "Initiate Session"}
              {!loading && <ArrowRight className="ml-2 w-5 h-5" />}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-sm text-slate-500">
            Don't have an account?{" "}
            <Link href="/signup" className="text-primary font-semibold hover:underline">
              Sign Up
            </Link>
          </p>
          <p className="text-sm text-slate-400">
            Authorized Personnel Only
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
