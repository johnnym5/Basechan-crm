
"use client";

import { useState, useMemo } from "react";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  Globe, 
  GraduationCap, 
  Banknote, 
  Calendar, 
  ChevronRight, 
  Bookmark,
  Plus,
  ArrowUpDown,
  Sparkles,
  ShieldCheck,
  Loader2,
  Zap,
  Info,
  ExternalLink,
  PlusCircle
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { discoverCourses, type DiscoveryOutput } from "@/ai/flows/course-discovery-flow";
import { useToast } from "@/hooks/use-toast";

/**
 * Global Course Finder & Discovery Terminal
 * Performs local database scans and internet-wide discovery for students.
 */
export default function ProgramFinderPage() {
  const { institutes, loading, addInstitute } = useInstitutes();
  const { isStudent, isAdmin } = useAuth();
  const { toast } = useToast();
  
  // Standard Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [feeRange, setFeeRange] = useState([50000]);
  const [sortBy, setSortBy] = useState("relevance");

  // Smart Discovery
  const [isSmartMode, setIsSmartMode] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiResults, setAiResults] = useState<DiscoveryOutput | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const allPrograms = useMemo(() => {
    return institutes.flatMap(inst => 
      (inst.programmes || []).map(p => ({ 
        ...p, 
        university: inst.name || "Unknown University", 
        country: inst.country || "Global", 
        city: inst.city || "Various", 
        institutionId: inst.id,
        intakeStatus: inst.intakeStatus || "Closed"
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
      
      const numericFee = parseInt(String(p.tuition).replace(/[^0-9]/g, "")) || 0;
      const matchesFee = numericFee <= feeRange[0];

      return matchesSearch && matchesCountry && matchesLevel && matchesFee;
    }).sort((a, b) => {
      if (sortBy === 'tuition-asc') return (parseInt(String(a.tuition).replace(/[^0-9]/g, "")) || 0) - (parseInt(String(b.tuition).replace(/[^0-9]/g, "")) || 0);
      if (sortBy === 'tuition-desc') return (parseInt(String(b.tuition).replace(/[^0-9]/g, "")) || 0) - (parseInt(String(a.tuition).replace(/[^0-9]/g, "")) || 0);
      return 0;
    });
  }, [allPrograms, searchQuery, countryFilter, levelFilter, feeRange, sortBy]);

  const countries = useMemo(() => 
    Array.from(new Set(institutes.map(i => i.country).filter(c => !!c))).sort(),
    [institutes]
  );
  
  const levels = useMemo(() => 
    Array.from(new Set(allPrograms.map(p => p.level).filter(l => !!l))).sort(),
    [allPrograms]
  );

  const handleSmartDiscovery = async () => {
    if (!aiQuery.trim()) return;
    setIsAiLoading(true);
    setAiResults(null);
    try {
      const results = await discoverCourses({
        query: aiQuery,
        availableSchools: institutes
      });
      setAiResults(results);
    } catch (error) {
      console.error("Discovery error:", error);
      toast({
        variant: "destructive",
        title: "Discovery Failed",
        description: "Could not establish connection to the Global Search Node.",
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAddToRegistry = async (rec: any) => {
    try {
      await addInstitute({
        name: rec.schoolName,
        country: rec.location?.split(',')?.pop()?.trim() || "International",
        city: rec.location?.split(',')[0]?.trim() || "Various",
        summary: rec.reason,
        website: rec.website || "",
        contactInfo: "Source: Global Discovery Scan",
        intakeStatus: "Open",
        programmes: [{
          id: crypto.randomUUID(),
          institutionId: "", // Will be assigned by hook
          title: rec.programTitle,
          level: "TBD",
          subjectArea: "General",
          intakeMonths: ["Various"],
          tuitionFee: parseInt(rec.estimatedTuition?.replace(/[^0-9]/g, "")) || 0,
          currency: "GBP",
          applicationFee: 0,
          entryRequirements: rec.reason,
          scholarshipAvailable: false,
          workPermitInfo: "Inquiry Required",
          createdAt: Date.now(),
          updatedAt: Date.now()
        }]
      });
      
      toast({
        title: "Partner Node Initialized",
        description: `${rec.schoolName} has been added to your Partner Database.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registry Error",
        description: "Could not ingest discovered institution.",
      });
    }
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-primary" />
            Global Search
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm font-bold uppercase tracking-widest mt-1">Identify educational paths from the database and across the internet.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant={isSmartMode ? "default" : "outline"} 
            onClick={() => setIsSmartMode(!isSmartMode)}
            className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-6 rounded-xl shadow-lg transition-all"
          >
            <Sparkles className={cn("w-4 h-4", isSmartMode ? "text-white" : "text-primary")} />
            {isSmartMode ? "Database Search" : "Global Discovery Scan"}
          </Button>
        </div>
      </div>

      {isSmartMode ? (
        <Card className="border-none shadow-2xl bg-slate-900 text-white overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="h-1 bg-primary"></div>
          <CardContent className="p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-primary animate-pulse" />
                <h2 className="text-lg font-black uppercase tracking-widest">Global Discovery Engine</h2>
              </div>
              <Badge variant="outline" className="border-primary/20 text-primary text-[8px] font-black uppercase h-5">Live Internet Scan Active</Badge>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type student goals or requirements. I will scan our database AND the internet for all available courses.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input 
                placeholder="e.g. Find affordable masters in Canada with 2.5 GPA requirement..." 
                className="h-14 bg-white/5 border-white/10 text-white font-medium text-sm rounded-xl focus-visible:ring-primary flex-1"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSmartDiscovery()}
              />
              <Button 
                onClick={handleSmartDiscovery} 
                disabled={isAiLoading || !aiQuery.trim()}
                className="h-14 px-10 font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-primary/40 rounded-xl bg-primary hover:bg-primary/90"
              >
                {isAiLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Searching Global Index...</span>
                  </div>
                ) : "Initiate Global Search"}
              </Button>
            </div>

            {aiResults && (
              <div className="pt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex gap-3">
                  <Info className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-xs font-medium text-slate-300 italic">"{aiResults.summary}"</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {aiResults.recommendations.map((rec, i) => (
                    <Card key={`ai-rec-${i}`} className="p-0 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/50 transition-all group overflow-hidden">
                      <div className="p-5 space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="flex flex-wrap gap-2">
                            <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase">{rec.matchScore}% Match</Badge>
                            <Badge variant="outline" className={cn(
                              "font-black text-[8px] uppercase h-4 border-none",
                              rec.source === 'Internet' ? "bg-amber-500/20 text-amber-400" : "bg-green-500/20 text-green-400"
                            )}>
                              {rec.source === 'Internet' ? 'Global Scan' : 'Database Match'}
                            </Badge>
                          </div>
                          <Zap className="w-3.5 h-3.5 text-primary opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                        
                        <div>
                          <h4 className="text-md font-black uppercase text-white leading-tight">{rec.programTitle}</h4>
                          <div className="flex items-center gap-2 mt-1 text-slate-400">
                            <Globe className="w-3.5 h-3.5" />
                            <p className="text-[10px] font-bold uppercase">{rec.schoolName} {rec.location && `• ${rec.location}`}</p>
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-400 leading-relaxed italic border-l-2 border-primary/20 pl-3">"{rec.reason}"</p>
                        
                        <div className="flex items-center justify-between pt-2">
                          <div className="space-y-0.5">
                            <p className="text-[8px] font-black uppercase text-slate-500">Estimated Cost</p>
                            <p className="text-xs font-black text-white">{rec.estimatedTuition || "Inquiry Required"}</p>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {rec.website && (
                              <Button size="sm" variant="ghost" className="text-[9px] font-black uppercase text-primary hover:text-primary hover:bg-primary/10 gap-2" asChild>
                                <a href={rec.website} target="_blank" rel="noopener noreferrer">
                                  Link to School <ExternalLink className="w-3 h-3" />
                                </a>
                              </Button>
                            )}
                            
                            {rec.source === 'Internet' && isAdmin && (
                              <Button 
                                size="sm" 
                                className="text-[9px] font-black uppercase gap-2 h-8 px-4 bg-white/10 hover:bg-white/20 text-white border-none"
                                onClick={() => handleAddToRegistry(rec)}
                              >
                                <PlusCircle className="w-3 h-3" /> Add to Database
                              </Button>
                            )}
                            
                            {rec.source === 'Registry' && (
                              <Button size="sm" className="text-[9px] font-black uppercase gap-2 h-8 px-4">
                                View Profile <ChevronRight className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-none shadow-2xl bg-card overflow-hidden">
          <div className="h-1 bg-primary/20"></div>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search local database programs..." 
                  className="pl-12 h-12 bg-input border-none text-sm font-bold rounded-xl"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="md:col-span-3">
                <Select value={countryFilter} onValueChange={setCountryFilter}>
                  <SelectTrigger className="h-12 border-none bg-input text-[10px] font-black uppercase tracking-widest rounded-xl">
                    <Globe className="w-3.5 h-3.5 mr-2 text-primary" />
                    <SelectValue placeholder="All Countries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-[10px] font-black uppercase">Database List</SelectItem>
                    {countries.map(c => (
                      <SelectItem key={`country-${c}`} value={c} className="text-[10px] font-black uppercase">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Select value={levelFilter} onValueChange={setLevelFilter}>
                  <SelectTrigger className="h-12 border-none bg-input text-[10px] font-black uppercase tracking-widest rounded-xl">
                    <GraduationCap className="w-3.5 h-3.5 mr-2 text-primary" />
                    <SelectValue placeholder="All Levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-[10px] font-black uppercase">All Levels</SelectItem>
                    {levels.map(l => (
                      <SelectItem key={`level-${l}`} value={l} className="text-[10px] font-black uppercase">{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-12 border-none bg-input text-[10px] font-black uppercase tracking-widest rounded-xl">
                    <ArrowUpDown className="w-3.5 h-3.5 mr-2 text-primary" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance" className="text-[10px] font-black uppercase">Relevance</SelectItem>
                    <SelectItem value="tuition-asc" className="text-[10px] font-black uppercase">Tuition: Low to High</SelectItem>
                    <SelectItem value="tuition-desc" className="text-[10px] font-black uppercase">Tuition: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!isSmartMode && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="flex items-center justify-between px-2">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Identifying {filteredPrograms.length} Database Paths
              </p>
            </div>

            {loading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scanning Database...</p>
              </div>
            ) : filteredPrograms.length === 0 ? (
              <Card className="h-64 border-2 border-dashed flex flex-col items-center justify-center bg-muted/5 rounded-3xl">
                <Search className="w-12 h-12 text-slate-200 mb-4" />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No matching programs in database.</p>
                <Button variant="link" className="text-primary font-black text-[10px] uppercase mt-2" onClick={() => { setSearchQuery(""); setCountryFilter("all"); setLevelFilter("all"); }}>Reset Filters</Button>
              </Card>
            ) : (
              filteredPrograms.map((prog, idx) => (
                <Card key={`prog-${prog.institutionId}-${prog.id || idx}`} className="group hover:shadow-2xl transition-all duration-500 border-none shadow-sm overflow-hidden bg-card">
                  <div className="h-1.5 bg-slate-100 group-hover:bg-primary transition-colors duration-500"></div>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center shrink-0 border border-primary/10 group-hover:scale-110 transition-transform">
                        <GraduationCap className="w-8 h-8 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-[7px] font-black uppercase h-4 bg-primary/5 text-primary border-primary/10">{prog.level}</Badge>
                              {prog.intakeStatus === 'Open' && <Badge className="text-[7px] font-black uppercase h-4 bg-green-500 text-white border-none">Open Intake</Badge>}
                            </div>
                            <h3 className="text-lg font-black text-foreground group-hover:text-primary transition-colors leading-tight">{prog.title || prog.name}</h3>
                            <div className="flex items-center gap-2 mt-1.5 text-slate-500">
                              <Globe className="w-3.5 h-3.5 text-primary/60" />
                              <span className="text-[10px] font-black uppercase tracking-widest">{prog.university} • {prog.city}, {prog.country}</span>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary rounded-xl transition-colors">
                            <Bookmark className="w-5 h-5" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-50">
                          <div className="space-y-1">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Tuition Fee</p>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                              <Banknote className="w-3.5 h-3.5 text-green-600" />
                              {prog.tuition}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Target Intake</p>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                              <Calendar className="w-3.5 h-3.5 text-blue-600" />
                              {Array.isArray(prog.intakeMonths) ? prog.intakeMonths.join(', ') : 'Various'}
                            </div>
                          </div>
                          <div className="space-y-1 hidden md:block">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Eligibility</p>
                            <p className="text-[10px] font-bold text-slate-600 uppercase truncate">GPA {prog.requirement || '3.0'}+</p>
                          </div>
                          <div className="flex items-end justify-end">
                            <Button size="sm" className="gap-2 text-[10px] font-black uppercase tracking-widest h-9 px-6 rounded-xl shadow-lg shadow-primary/10">
                              Initiate Path <ChevronRight className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
                <Filter className="w-32 h-32" />
              </div>
              <CardHeader className="relative z-10">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Advanced Search</CardTitle>
                <CardDescription className="text-[9px] text-slate-400 uppercase font-bold">Refine search parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 relative z-10">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tuition Ceiling</span>
                    <span className="text-xs font-black text-primary">£{feeRange[0].toLocaleString()}</span>
                  </div>
                  <Slider 
                    value={feeRange} 
                    max={100000} 
                    step={1000} 
                    onValueChange={setFeeRange}
                    className="py-4" 
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Eligibility Factors</p>
                  {[
                    { label: "Scholarship Priority", color: "bg-green-500" },
                    { label: "Work Permit (PGWP)", color: "bg-blue-50" },
                    { label: "English Waiver Available", color: "bg-amber-500" },
                  ].map((factor, i) => (
                    <div key={`factor-${i}`} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
                      <div className={cn("w-2 h-2 rounded-full shadow-lg", factor.color)} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">{factor.label}</span>
                    </div>
                  ))}
                </div>

                <Button className="w-full bg-primary hover:bg-primary/90 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl shadow-primary/40 rounded-xl">
                  Update Stream
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Recent Shortlist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="py-12 text-center border-2 border-dashed rounded-2xl bg-muted/5">
                  <Bookmark className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-[9px] font-black uppercase text-slate-400">Database Empty</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
