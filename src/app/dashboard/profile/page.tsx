"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  ShieldCheck, 
  Moon, 
  Sun, 
  Smartphone, 
  Key, 
  Lock, 
  Eye,
  Activity,
  EyeOff,
  Loader2
} from "lucide-react";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { logSystemAction } from "@/lib/logger";

/**
 * Personal Authorized Profile Node
 * Manages user identity, appearance preferences, and security protocols.
 */
export default function ProfilePage() {
  const { profile, theme, setTheme } = useAuth();
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.fullName || (profile as any).name || "");
      setUsername(profile.username || "");
      setPassphrase(profile.passphrase || "");
    }
  }, [profile]);

  const handleUpdateProfile = async () => {
    if (!profile?.uid) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", profile.uid);
      
      await updateDoc(userRef, {
        fullName: name.trim(),
        username: username.trim().toLowerCase(),
        passphrase: passphrase.trim(),
        updatedAt: Date.now()
      });

      await logSystemAction(
        "Identity Protocol Updated", 
        `User modified personal dossier metadata.`, 
        profile.fullName || (profile as any).name || "User"
      );

      toast({
        title: "Dossier Updated",
        description: "Your terminal identity has been synchronized.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not synchronize identity changes.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">Authorized Profile</h1>
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest mt-1">Personnel Metadata & Environment Config</p>
        </div>
        <Badge variant="outline" className="px-4 py-1.5 gap-2 bg-white dark:bg-slate-900 border-primary/20 text-primary">
          <ShieldCheck className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-widest">Security Level: {profile?.role}</span>
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Identity & Security */}
        <div className="md:col-span-2 space-y-8">
          <Card className="border-none shadow-xl overflow-hidden">
            <div className="h-2 bg-primary"></div>
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-md font-black uppercase tracking-widest flex items-center gap-3">
                <User className="w-5 h-5 text-primary" />
                Terminal Identity
              </CardTitle>
              <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Update your visible name and terminal credentials.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Legal Name</Label>
                  <Input 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    className="h-12 border-slate-200 dark:border-slate-800 font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Terminal Username</Label>
                  <Input 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))} 
                    className="h-12 border-slate-200 dark:border-slate-800 font-mono"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Security Passphrase</Label>
                <div className="relative">
                  <Input 
                    type={showPass ? "text" : "password"}
                    value={passphrase} 
                    onChange={(e) => setPassphrase(e.target.value)} 
                    className="h-12 border-slate-200 dark:border-slate-800 pr-12 font-mono"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors p-2"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized Email (Read-Only)</Label>
                <Input value={profile?.email || ""} disabled className="h-12 bg-slate-50 dark:bg-slate-900 border-dashed opacity-60 font-bold" />
              </div>
              <Button 
                onClick={handleUpdateProfile} 
                disabled={loading}
                className="w-full h-12 font-black uppercase tracking-widest shadow-lg shadow-primary/20"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Changes"}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-md font-black uppercase tracking-widest flex items-center gap-3">
                <Lock className="w-5 h-5 text-primary" />
                Security Protocols
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-2xl bg-slate-50/30 dark:bg-slate-900/30">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Key className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold dark:text-white">Active Session</p>
                    <p className="text-[10px] text-slate-500 uppercase font-medium">Terminal Node Synchronized</p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-[10px] font-black uppercase text-amber-800">Security Warning</p>
                <p className="text-[9px] text-amber-700 font-medium uppercase mt-1 leading-relaxed">
                  Always use a strong, unique passphrase to protect your counselor terminal. Identity theft within the registry is logged and audited.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Appearance & Roadmap */}
        <div className="space-y-8">
          <Card className="border-none shadow-xl">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-md font-black uppercase tracking-widest flex items-center gap-3">
                <Eye className="w-5 h-5 text-primary" />
                Interface Config
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              {[
                { id: 'light', name: 'Light Terminal', icon: Sun, color: 'text-amber-500' },
                { id: 'dark', name: 'Dark Ops', icon: Moon, color: 'text-indigo-400' },
                { id: 'amoled', name: 'AMOLED (Pure Black)', icon: Smartphone, color: 'text-slate-900 dark:text-white' },
              ].map((t) => {
                const Icon = t.icon;
                const isActive = theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id as any)}
                    className={cn(
                      "w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 group",
                      isActive 
                        ? "bg-primary border-primary text-white shadow-lg" 
                        : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-primary/30"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={cn("w-5 h-5", isActive ? "text-white" : t.color)} />
                      <span className={cn("text-xs font-black uppercase tracking-widest", isActive ? "text-white" : "text-slate-600 dark:text-slate-400")}>
                        {t.name}
                      </span>
                    </div>
                    {isActive && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Activity className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Terminal Roadmap</CardTitle>
              <CardDescription className="text-[9px] text-slate-400 uppercase font-bold">Planned Features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              {[
                { name: 'Custom Signatures', desc: 'Counselor-specific branding.' },
                { name: 'Browser Push', desc: 'Real-time application alerts.' },
                { name: 'Device Log', desc: 'Audit active sessions.' },
              ].map((f, i) => (
                <div key={i} className="flex gap-3 items-start group">
                  <div className="w-1 h-8 bg-primary/40 rounded-full group-hover:bg-primary transition-colors" />
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-tight">{f.name}</p>
                    <p className="text-[9px] text-slate-500 uppercase">{f.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
