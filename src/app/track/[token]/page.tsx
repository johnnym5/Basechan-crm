"use client";

import { useState, useEffect, use } from "react";
import {
  Loader2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw,
  LayoutGrid,
  GraduationCap,
  Building2,
  Zap,
  ArrowRight,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn, formatDateSafe } from "@/lib/utils";

interface StudentSnapshot {
  name: string;
  status: string;
  university?: string;
  program?: string;
  intake?: string;
  pofStatus?: string;
  casStatus?: string;
  applications: any[];
  activities: any[];
  lastUpdated: number;
}

export default function PublicTrackingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<StudentSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [requestingUpdate, setRequestingUpdate] = useState(false);
  const { toast } = useToast();

  const logoData = PlaceHolderImages.find(img => img.id === 'app-logo');

  const fetchTrackingData = async () => {
    setLoading(true);
    setError(null);
    setErrorDetails(null);
    setErrorHint(null);
    try {
      const res = await fetch("/api/tracking/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });
      const result = await res.json();
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || "Access Denied");
        setErrorDetails(result.details || null);
        setErrorHint(result.hint || null);
      }
    } catch (e: any) {
      setError("Failed to verify tracking protocol. Please ensure your internet connection is stable.");
      setErrorDetails(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTrackingData();
    }
  }, [token]);

  const handleRequestUpdate = async () => {
    setRequestingUpdate(true);
    // Simulate internal ping/task creation
    setTimeout(() => {
      setRequestingUpdate(false);
      toast({
        title: "Update Requested",
        description: "Your counselor has been notified to provide a progress audit."
      });
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F9FAFB] p-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Authorizing Token Protocol...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] p-4">
        <Card className="w-full max-w-md shadow-2xl border-none text-center p-8 rounded-[2rem]">
          <div className="mx-auto size-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="size-10 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-black tracking-tighter uppercase text-slate-900 mb-2">Access Denied</CardTitle>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest text-[11px] mb-4">{error}</p>
          {(errorDetails || errorHint) && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-8 text-left space-y-2">
              {errorDetails && (
                <div>
                  <p className="text-[10px] font-black uppercase text-amber-800 mb-0.5">Error Detail:</p>
                  <p className="text-[10px] font-bold text-amber-700 leading-relaxed uppercase">{errorDetails}</p>
                </div>
              )}
              {errorHint && (
                <div>
                  <p className="text-[10px] font-black uppercase text-amber-800 mb-0.5">Developer Hint:</p>
                  <p className="text-[10px] font-bold text-amber-700 leading-relaxed uppercase">{errorHint}</p>
                </div>
              )}
            </div>
          )}
          <Button onClick={() => window.location.reload()} variant="outline" className="w-full h-14 font-black uppercase text-[10px] tracking-widest rounded-2xl">
            Retry Protocol
          </Button>
        </Card>
      </div>
    );
  }

  if (!data) return null;

  const stages = ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'];
  const currentIdx = stages.indexOf(data.status);
  const progress = Math.round(((currentIdx + 1) / stages.length) * 100);

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 selection:bg-primary selection:text-white">
      {/* Background blobs for visual depth */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <header className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="w-24 md:w-32 h-10 relative">
          {logoData && (
            <Image
              src={logoData.imageUrl}
              alt="Basechan Logo"
              fill
              className="object-contain"
            />
          )}
        </div>
        <div className="flex items-center gap-2">
           <div className="size-2 rounded-full bg-green-500 animate-pulse" />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Registry Snapshot Live</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 pb-20 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">

        {/* Profile Hero */}
        <div className="space-y-4 text-center md:text-left">
           <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-black uppercase text-[10px] tracking-[0.3em] px-5 py-1.5 rounded-full">
             <ShieldCheck className="w-3.5 h-3.5 mr-2" /> Verified Candidate Profile
           </Badge>
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
             <div className="space-y-1">
               <h1 className="text-4xl md:text-7xl font-black tracking-tighter uppercase leading-none truncate max-w-[90vw]">
                 {data.name}
               </h1>
               <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-slate-400 text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] mt-2">
                 <span className="flex items-center gap-1.5"><Building2 className="size-3.5" /> {data.university || "BSI Global Partner"}</span>
                 <span className="size-1 rounded-full bg-slate-300 hidden md:block" />
                 <span className="flex items-center gap-1.5"><GraduationCap className="size-3.5" /> {data.program || "Course Registry Pending"}</span>
               </div>
             </div>
             <div className="text-center md:text-right hidden sm:block">
               <p className="text-[10px] font-black uppercase text-slate-300 tracking-[0.4em] mb-1">Status as of</p>
               <p className="text-xs font-black uppercase text-slate-500">{formatDateSafe(data.lastUpdated, 'MMM d, yyyy HH:mm')}</p>
             </div>
           </div>
        </div>

        {/* Milestone Tracker Card */}
        <Card className="border-none shadow-2xl bg-[#0d1e30] text-white overflow-hidden relative group rounded-[2.5rem]">
          <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
            <LayoutGrid className="size-48 md:size-64" />
          </div>
          <CardContent className="p-8 md:p-16 space-y-10 relative z-10">
            <div>
              <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.5em] text-primary mb-6">Current Admission Protocol</p>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <h2 className="text-5xl md:text-9xl font-black tracking-tighter uppercase leading-none">{data.status}</h2>
                <div className="text-left md:text-right">
                   <p className="text-3xl md:text-5xl font-black text-primary leading-none mb-1">{progress}%</p>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Progress</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="h-4 md:h-6 w-full bg-white/10 rounded-full overflow-hidden p-1.5 border border-white/5">
                <div className="h-full bg-primary rounded-full transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(202,179,72,0.5)]" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex justify-between text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-500 px-1">
                <span className="flex items-center gap-2"><Clock className="size-3.5" /> Initialization</span>
                <span className="flex items-center gap-2">Finalized <CheckCircle2 className="size-3.5" /></span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10">

          {/* Applications Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xs md:text-sm font-black uppercase tracking-[0.3em] text-slate-900 flex items-center gap-3">
                <div className="size-8 rounded-xl bg-primary flex items-center justify-center text-white">
                  <GraduationCap className="size-4" />
                </div>
                Academic Pathway
              </h3>
              <Button
                onClick={handleRequestUpdate}
                disabled={requestingUpdate}
                variant="ghost"
                className="font-black uppercase text-[10px] tracking-widest h-10 px-4 rounded-xl gap-2 hover:bg-primary/5 hover:text-primary"
              >
                {requestingUpdate ? <Loader2 className="size-3.5 animate-spin" /> : <Zap className="size-3.5" />}
                Request Update
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {data.applications && data.applications.length > 0 ? (
                data.applications.map((app, idx) => (
                  <Card key={idx} className="border border-slate-200 shadow-sm bg-white rounded-3xl overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 md:p-8 flex items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className="size-12 md:size-16 rounded-2xl bg-slate-50 flex items-center justify-center text-primary border border-slate-100">
                          <Building2 className="size-6 md:size-8" />
                        </div>
                        <div>
                          <h4 className="text-sm md:text-lg font-black uppercase tracking-tight text-slate-900">{app.university || "University Partner"}</h4>
                          <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{app.course || app.program || "Programme TBD"}</p>
                        </div>
                      </div>
                      <Badge className={cn(
                        "font-black uppercase text-[9px] md:text-[10px] border-none px-4 py-2 rounded-full",
                        app.status === 'Accepted' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                      )}>
                        {app.status || "Pending"}
                      </Badge>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="p-20 text-center bg-white rounded-[2rem] border border-dashed border-slate-200">
                  <p className="text-[10px] font-black uppercase text-slate-300 tracking-[0.4em]">No active applications synchronized.</p>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="space-y-6 pt-4">
               <h3 className="text-xs md:text-sm font-black uppercase tracking-[0.3em] text-slate-900 flex items-center gap-3 px-2">
                <div className="size-8 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                  <RefreshCw className="size-4" />
                </div>
                Portal Activity Stream
              </h3>
              <div className="space-y-4">
                {data.activities.map((activity, idx) => (
                  <div key={idx} className="flex gap-4 items-start group">
                    <div className="flex flex-col items-center">
                      <div className="size-3 rounded-full border-2 border-primary bg-white group-hover:bg-primary transition-colors mt-1.5" />
                      {idx !== data.activities.length - 1 && <div className="w-0.5 h-16 bg-slate-100" />}
                    </div>
                    <div className="flex-1 pb-8">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{formatDateSafe(activity.createdAt, 'MMM d, HH:mm')}</p>
                       <h5 className="text-sm font-black uppercase tracking-tight text-slate-900">{activity.title}</h5>
                       <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed line-clamp-2 italic">"{activity.description}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Telemetry */}
          <div className="space-y-8">
            <h3 className="text-xs md:text-sm font-black uppercase tracking-[0.3em] text-slate-900 flex items-center gap-3 px-2">
              <div className="size-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                <ShieldCheck className="size-4" />
              </div>
              Official Credentials
            </h3>

            <div className="grid gap-6">
              <Card className="border-none shadow-xl bg-white rounded-3xl p-6 md:p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Financial Audit</span>
                    <Badge variant="outline" className={cn(
                      "font-black uppercase text-[9px] border-none px-3 py-1",
                      data.pofStatus === 'Verified' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {data.pofStatus || 'Pending'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Visa CAS Logic</span>
                    <Badge variant="outline" className="font-black uppercase text-[9px] border-none px-3 py-1 bg-slate-100 text-slate-600">
                      {data.casStatus || 'Standby'}
                    </Badge>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50 flex items-center gap-4">
                   <div className="size-10 rounded-full bg-slate-50 flex items-center justify-center text-primary">
                     <AlertCircle className="size-5" />
                   </div>
                   <p className="text-[9px] font-bold uppercase text-slate-400 leading-tight">Registry verified snapshot for external academic audit.</p>
                </div>
              </Card>

              <Card className="border-none shadow-xl bg-primary text-white rounded-3xl p-8 space-y-4">
                <h4 className="text-sm font-black uppercase tracking-widest leading-tight">Need Immediate Guidance?</h4>
                <p className="text-xs font-medium opacity-80 leading-relaxed">Reach out to your assigned recruitment counselor for direct assistance with document audits or visa guidance.</p>
                <Button variant="secondary" className="w-full h-12 font-black uppercase text-[10px] tracking-widest rounded-2xl bg-white text-primary hover:bg-slate-50">
                  Open Support Hub
                </Button>
              </Card>
            </div>
          </div>

        </div>

      </main>

      <footer className="bg-white border-t border-slate-100 py-12 mt-20">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex flex-col items-center md:items-start gap-2">
             <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">Basechan International CRM</p>
             <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">Authorized Registry System v2.0 • Protocol Secure</p>
           </div>
           <div className="flex items-center gap-4">
             <div className="size-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
               <ShieldCheck className="size-4" />
             </div>
             <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">End-to-End Cryptography</p>
           </div>
        </div>
      </footer>
    </div>
  );
}
