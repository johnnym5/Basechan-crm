"use client";

import { useState, useMemo } from "react";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  CloudOff,
  Globe, 
  GraduationCap, 
  Banknote, 
  Calendar, 
  ChevronRight, 
  Bookmark,
  Sparkles,
  Loader2,
  Zap,
  Info,
  ExternalLink,
  PlusCircle,
  ArrowUpDown,
  BookOpen,
  Clock,
  CheckCircle2,
  FileSearch,
  LayoutGrid
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { discoverCourses, type DiscoveryOutput } from "@/ai/flows/course-discovery-flow";
import { useToast } from "@/hooks/use-toast";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

/**
 * High-Density Program Finder
 * Matches the Basechan CRM Screenshot for professional recruitment oversight.
 */
export default function ProgramFinderPage() {
  const { institutes, loading } = useInstitutes();
  const { toast } = useToast();
  const { isOnline } = useNetworkStatus();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [activeType, setActiveType] = useState("Higher Edu. Programs");
  
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiResult, setAiResult] = useState<DiscoveryOutput | null>(null);
  const [aiFallbackReason, setAiFallbackReason] = useState<string | null>(null);

  const programTypes = [
    "Higher Edu. Programs", 
    "Language Programs", 
    "Summer School", 
    "Career Program", 
    "High School", 
    "Boarding School"
  ];

  const allPrograms = useMemo(() => {
    return institutes.flatMap(inst => 
      (inst.programmes || []).map(p => ({ 
        ...p, 
        university: inst.name || "Unknown University", 
        country: inst.country || "Global", 
        city: inst.city || "Various", 
        institutionId: inst.id,
        duration: p.duration || "4 Years",
        applicationFee: p.applicationFee || 29,
        testScores: p.testScores || "IELTS - 6.0 (5.5)",
        studyMode: p.studyMode || "Full Time",
        language: p.language || "English",
        openStatus: p.openStatus || "N/A"
      }))
    );
  }, [institutes]);

  const filteredPrograms = useMemo(() => {
    return allPrograms.filter(p => {
      const title = p.title || p.name || "";
      const university = p.university || "";
      const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           university.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCountry = countryFilter === "all" || p.country === countryFilter;
      const matchesLevel = levelFilter === "all" || p.level === levelFilter;
      return matchesSearch && matchesCountry && matchesLevel;
    });
  }, [allPrograms, searchQuery, countryFilter, levelFilter]);

  const countries = useMemo(() => 
    Array.from(new Set(institutes.map(i => i.country).filter(c => !!c))).sort(),
    [institutes]
  );

  const handleAiSmartSearch = async () => {
    if (!searchQuery.trim()) {
      toast({ title: "Query Required", description: "Enter interests (e.g. 'Computer Science with Scholarship') to start AI scan." });
      return;
    }

    if (!isOnline) {
      setAiResult(null);
      setAiFallbackReason("AI suggestions are unavailable offline. Rule-based search is active with your local programme records.");
      toast({ title: "Action unavailable offline", description: "Using manual rule-based search instead." });
      return;
    }
    
    setIsAiSearching(true);
    setAiFallbackReason(null);
    try {
      const result = await Promise.race([
        discoverCourses({
          query: searchQuery,
          availableSchools: institutes.slice(0, 15) // Limit context window
        }),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error("AI request timed out")), 15000)
        ),
      ]);
      setAiResult(result);
      toast({ title: "AI Scan Complete", description: "Smart recommendations derived from registry." });
    } catch (e) {
      setAiResult(null);
      setAiFallbackReason("AI suggestions could not be loaded. The manual rule-based search below is still available.");
      toast({ title: "Rule-Based Search Active", description: "AI matching failed gracefully, so standard filters remain available." });
    } finally {
      setIsAiSearching(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <LayoutGrid className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Programs</h1>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search Programs/Institutions" 
              className="pl-10 h-11 bg-input border-none rounded-xl text-sm font-bold shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button 
            onClick={handleAiSmartSearch} 
            disabled={isAiSearching}
            className={cn(
              "h-11 rounded-full px-6 text-white font-black uppercase text-[10px] tracking-widest gap-2",
              isOnline ? "bg-[#4F378B] hover:bg-[#3f2d70]" : "bg-[#725B00] hover:bg-[#725B00]"
            )}
          >
            {isAiSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : isOnline ? <Sparkles className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
            Smart Scan
          </Button>
        </div>
      </div>

      {aiFallbackReason && (
        <Card className="overflow-hidden rounded-[28px] border-0 bg-[#FFF8E6] ring-1 ring-[#F8E6B8]">
          <CardContent className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] bg-[#F8E6B8] text-[#725B00]">
                  <FileSearch className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-[0.16em] text-[#725B00]">Rule-Based Search Active</h4>
                  <p className="mt-1 text-sm leading-6 text-[#725B00]/80">{aiFallbackReason}</p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setAiFallbackReason(null)}
                className="rounded-full text-[#725B00] hover:bg-white/60"
              >
                Continue Manually
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {aiResult && (
        <Card className="border-2 border-indigo-100 bg-indigo-50/30 overflow-hidden animate-in slide-in-from-top-4 duration-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-900">AI Advisor Recommendations</h4>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setAiResult(null)} className="h-6 w-6 p-0 text-indigo-400"><LayoutGrid className="w-4 h-4 rotate-45" /></Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {aiResult.recommendations.map((rec, i) => (
                <div key={i} className="p-4 bg-white rounded-xl border border-indigo-100 shadow-sm space-y-2">
                  <p className="text-xs font-black text-indigo-600 uppercase">{rec.title}</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">{rec.university}</p>
                  <p className="text-[10px] text-slate-600 italic leading-relaxed">"{rec.reason}"</p>
                  <div className="pt-2 flex justify-between items-center">
                    <span className="text-[9px] font-black text-slate-400 uppercase">Estimated: {rec.tuition}</span>
                    <Button variant="link" className="h-4 p-0 text-indigo-600 text-[9px] font-black uppercase">Apply Now</Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-indigo-100 flex items-center gap-2">
              <Info className="w-4 h-4 text-indigo-400" />
              <p className="text-[10px] text-indigo-700 font-medium">{aiResult.summary}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col space-y-6">
        <div className="flex items-center gap-8 border-b">
          <button className="pb-3 border-b-2 border-primary text-primary text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            All Programs <Badge variant="secondary" className="bg-primary/10 text-primary h-4 px-1.5 text-[8px]">{filteredPrograms.length}</Badge>
          </button>
          <button className="pb-3 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-slate-600 transition-colors">
            Shortlisted Programs
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {programTypes.map(type => (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              className={cn(
                "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                activeType === type 
                  ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                  : "bg-background text-slate-500 border-slate-200 hover:border-primary/30"
              )}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          <Select value={countryFilter} onValueChange={setCountryFilter}>
            <SelectTrigger className="h-10 bg-background border-slate-200 text-[9px] font-black uppercase"><SelectValue placeholder="Destination Country" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-[9px] font-black uppercase">All Countries</SelectItem>
              {countries.map(c => <SelectItem key={c} value={c} className="text-[9px] font-black uppercase">{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="h-10 bg-background border-slate-200 text-[9px] font-black uppercase"><SelectValue placeholder="Study Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-[9px] font-black uppercase">All Levels</SelectItem>
              <SelectItem value="Bachelors" className="text-[9px] font-black uppercase">Bachelors</SelectItem>
              <SelectItem value="Masters" className="text-[9px] font-black uppercase">Masters</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="h-10 bg-background border-slate-200 text-[9px] font-black uppercase"><SelectValue placeholder="Field of Study" /></SelectTrigger>
            <SelectContent><SelectItem value="all" className="text-[9px] font-black uppercase">All Fields</SelectItem></SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="h-10 bg-background border-slate-200 text-[9px] font-black uppercase"><SelectValue placeholder="Select Intake" /></SelectTrigger>
            <SelectContent><SelectItem value="all" className="text-[9px] font-black uppercase">All Intakes</SelectItem></SelectContent>
          </Select>
          <div className="flex items-center justify-between px-3 h-10 bg-background border rounded-md border-slate-200">
            <span className="text-[9px] font-black uppercase text-slate-500">No Application Fee</span>
            <div className="w-8 h-4 bg-slate-200 rounded-full relative"><div className="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full shadow-sm"></div></div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>
        ) : filteredPrograms.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed rounded-2xl bg-muted/5">
            <p className="text-[10px] font-black uppercase text-slate-400">No matching programs found.</p>
          </div>
        ) : filteredPrograms.map((prog, idx) => (
          <Card key={idx} className="border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="w-20 h-20 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shrink-0">
                  <GraduationCap className="w-10 h-10 text-slate-300" />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-black text-primary hover:underline cursor-pointer uppercase leading-tight">{prog.title}</h3>
                        <ExternalLink className="w-3.5 h-3.5 text-primary opacity-40" />
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {prog.university}, {prog.country} • Campus: {prog.city}
                      </p>
                      <p className="text-[9px] font-black text-green-600 uppercase mt-1">Available Intakes: {prog.intakeMonths?.join(' • ') || 'Various'}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-primary" />
                        <span className="text-[9px] font-black uppercase text-slate-500">Compare</span>
                      </div>
                      <button className="flex items-center gap-1.5 text-slate-400 hover:text-red-500 transition-colors">
                        <Bookmark className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-black uppercase">Shortlist</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 pt-4 border-t border-slate-50">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Duration</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-900 uppercase">{prog.duration}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Banknote className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Tuition Fee</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-900 uppercase">£{prog.tuitionFee?.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <BookOpen className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Application Fee</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-900 uppercase">£{prog.applicationFee?.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <FileSearch className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Test Scores</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-900 uppercase">{prog.testScores}</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button className="bg-primary hover:bg-primary/90 text-white font-black uppercase text-[10px] tracking-widest px-8 rounded-lg h-10 shadow-lg shadow-primary/20">
                      Create Application
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
