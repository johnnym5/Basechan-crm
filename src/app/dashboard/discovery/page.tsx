"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { schoolDiscoveryService } from "@/services/firebase/schoolDiscoveryService";
import { 
  Search, 
  Globe, 
  Building2, 
  MapPin, 
  Sparkles, 
  History, 
  Filter, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  ExternalLink,
  Plus,
  ArrowRight,
  ShieldCheck,
  Zap,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { dbOps } from "@/lib/db";
import { formatDateSafe, cn } from "@/lib/utils";
import { SchoolType, IntakeStatus } from "@/lib/types";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SchoolReviewDrawer } from "@/components/discovery/SchoolReviewDrawer";

/**
 * Intelligent School Discovery Terminal
 */
export default function DiscoveryPage() {
  const { profile, isAdmin, isCounselor } = useAuth();
  const { toast } = useToast();
  
  const [searchParams, setSearchParams] = useState({
    name: "",
    city: "",
    country: "",
    type: "university",
    keywords: ""
  });
  
  const [results, setResults] = useState<any[]>([]);
  const [summary, setSummary] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<any | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Fetch Search Logs
  const { data: logs = [], refetch: refreshLogs } = useQuery({
    queryKey: ['discoveryLogs'],
    queryFn: async () => {
      const data = await dbOps.getAll<any>('schoolSearchLogs');
      return data.sort((a, b) => b.searchedAt - a.searchedAt);
    }
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setIsSearching(true);
    setCurrentPage(1); // Reset to first page
    try {
      const result = await schoolDiscoveryService.performSearch(searchParams, profile.uid);
      setResults(result.schools);
      setSummary(result.summary);
      refreshLogs();
      toast({
        title: "Scan Sequence Complete",
        description: `Discovery node identified ${result.schools.length} institutions.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Discovery Fault",
        description: "Could not establish connection to the search agent.",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const getIntakeBadge = (status: IntakeStatus) => {
    switch (status) {
      case 'accepting': return "bg-green-100 text-green-700 border-green-200";
      case 'not_accepting': return "bg-red-100 text-red-700 border-red-200";
      case 'needs_review': return "bg-amber-100 text-amber-700 border-amber-200";
      default: return "bg-slate-100 text-slate-500 border-slate-200";
    }
  };

  // Pagination Logic
  const totalPages = Math.ceil(results.length / itemsPerPage);
  const paginatedResults = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return results.slice(startIndex, startIndex + itemsPerPage);
  }, [results, currentPage]);

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Globe className="w-8 h-8 text-primary" />
            Institution Discovery
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm font-bold uppercase tracking-widest mt-1">Smart web-scan for recruitment intake and availability.</p>
        </div>
        <Badge variant="outline" className="w-fit bg-primary/5 text-primary border-primary/20 py-1.5 px-4 gap-2">
          <Zap className="w-3.5 h-3.5" />
          <span className="text-[10px] font-black uppercase tracking-widest">Intelligence Agent Active</span>
        </Badge>
      </div>

      <Tabs defaultValue="search" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-8">
          <TabsTrigger value="search" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest">Search Node</TabsTrigger>
          <TabsTrigger value="history" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest">Protocol Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-8 mt-0">
          <Card className="border-none shadow-xl bg-card overflow-hidden">
            <div className="h-1.5 bg-primary"></div>
            <CardHeader className="bg-muted/20 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-md font-black uppercase tracking-widest">Discovery Protocol</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase">Define search parameters for the intelligence agent.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Target Institution / Name</Label>
                  <Input 
                    placeholder="e.g. University of Toronto" 
                    className="h-12 bg-input border-none font-bold"
                    value={searchParams.name}
                    onChange={(e) => setSearchParams({ ...searchParams, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Category</Label>
                  <Select 
                    value={searchParams.type} 
                    onValueChange={(val) => setSearchParams(prev => ({ ...prev, type: val }))}
                  >
                    <SelectTrigger className="h-12 bg-input border-none uppercase text-[10px] font-black">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="university" className="text-[10px] font-black uppercase">University</SelectItem>
                      <SelectItem value="college" className="text-[10px] font-black uppercase">College</SelectItem>
                      <SelectItem value="secondary" className="text-[10px] font-black uppercase">Secondary School</SelectItem>
                      <SelectItem value="training_center" className="text-[10px] font-black uppercase">Training Center</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">City / Country</Label>
                  <Input 
                    placeholder="e.g. Canada" 
                    className="h-12 bg-input border-none font-bold"
                    value={searchParams.country}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, country: e.target.value }))}
                  />
                </div>
                <div className="md:col-span-4 flex items-center gap-4 pt-2">
                  <Input 
                    placeholder="Extra Context (e.g. 'intake sept 2025', 'scholarship available')" 
                    className="h-11 bg-input border-none font-medium italic text-xs"
                    value={searchParams.keywords}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, keywords: e.target.value }))}
                  />
                  <Button 
                    type="submit" 
                    disabled={isSearching} 
                    className="h-11 px-8 font-black uppercase text-[10px] tracking-widest gap-2 shadow-lg shadow-primary/20"
                  >
                    {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Initialize Scan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {summary && (
            <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl flex gap-3 animate-in fade-in slide-in-from-top-1">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-black uppercase text-primary tracking-widest">Protocol Status: Analysis Complete</p>
                <p className="text-[11px] text-slate-600 font-medium mt-1 leading-relaxed">{summary}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Extracted Results</h3>
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-[8px] font-black uppercase">{results.length} Found</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedResults.map((school, i) => (
                <Card key={i} className="group hover:shadow-2xl transition-all border-none shadow-sm overflow-hidden bg-card flex flex-col h-full">
                  <div className={cn("h-1.5 transition-colors", school.isDuplicate ? "bg-amber-500" : "bg-slate-100 group-hover:bg-primary")}></div>
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10">
                        <Building2 className="w-6 h-6 text-primary" />
                      </div>
                      <Badge className={cn("text-[7px] font-black uppercase border-none h-4 px-1.5", getIntakeBadge(school.intakeStatus))}>
                        {school.intakeStatus.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="mt-4">
                      <CardTitle className="text-lg font-black tracking-tight text-slate-900 group-hover:text-primary transition-colors uppercase leading-tight">
                        {school.name}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1 text-slate-500">
                        <MapPin className="w-3 h-3" />
                        <span className="text-[9px] font-black uppercase tracking-widest">{school.city}, {school.country}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 flex-1 flex flex-col">
                    {school.isDuplicate && (
                      <div className="p-2 bg-amber-50 border border-amber-100 rounded-lg flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <p className="text-[8px] font-bold text-amber-700 uppercase leading-tight">{school.matchReason}</p>
                      </div>
                    )}
                    
                    <div className="space-y-3 flex-1">
                      <p className="text-[10px] text-slate-500 line-clamp-3 leading-relaxed font-medium">"{school.description}"</p>
                      
                      {school.programmes && school.programmes.length > 0 && (
                        <div className="pt-2 border-t border-slate-50">
                          <p className="text-[8px] font-black uppercase text-slate-400 mb-2 flex items-center gap-1">
                            <GraduationCap className="w-2.5 h-2.5" />
                            Academic Catalog
                          </p>
                          <div className="space-y-1">
                            {school.programmes.slice(0, 3).map((p: any, idx: number) => (
                              <div key={idx} className="flex items-center justify-between text-[9px] font-bold text-slate-700 uppercase">
                                <span className="truncate max-w-[150px]">{p.name}</span>
                                <span className="text-[7px] text-slate-400">{p.level}</span>
                              </div>
                            ))}
                            {school.programmes.length > 3 && (
                              <p className="text-[7px] font-black text-primary uppercase">... +{school.programmes.length - 3} More Courses</p>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {school.tags.slice(0, 3).map((tag: string) => (
                          <Badge key={tag} variant="secondary" className="bg-slate-50 text-slate-500 border-none text-[7px] font-black uppercase h-4">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-50 flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 text-[9px] font-black uppercase h-9 rounded-xl border-slate-200"
                        asChild
                      >
                        <a href={school.website} target="_blank"><ExternalLink className="w-3 h-3 mr-1.5" /> Site</a>
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1 text-[9px] font-black uppercase h-9 rounded-xl shadow-md"
                        onClick={() => { setSelectedSchool(school); setIsReviewOpen(true); }}
                      >
                        <ShieldCheck className="w-3 h-3 mr-1.5" /> Review & Add
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {results.length === 0 && !isSearching && (
                <div className="col-span-full py-24 text-center border-2 border-dashed rounded-3xl bg-slate-50/50">
                  <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                  <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Discovery Node Idle</p>
                  <p className="text-[10px] text-slate-300 uppercase font-bold mt-2">Initialize a scan sequence to identify institutions.</p>
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-8">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9 px-4 font-black uppercase text-[10px]"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                </Button>
                <div className="flex items-center gap-2">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={cn(
                        "size-8 rounded-lg text-[10px] font-black transition-all",
                        currentPage === i + 1 
                          ? "bg-primary text-white" 
                          : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                      )}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9 px-4 font-black uppercase text-[10px]"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <History className="w-4 h-4 text-primary" />
                Audit Trail: Intelligence Logs
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {logs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs uppercase border",
                        log.status === 'success' ? "bg-green-50 text-green-600 border-green-100" : "bg-red-50 text-red-600 border-red-100"
                      )}>
                        {log.resultsCount}
                      </div>
                      <div>
                        <p className="text-sm font-black text-foreground uppercase truncate max-w-[300px]">{log.query}</p>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                          {formatDateSafe(log.searchedAt, 'MMM d, HH:mm')} • Agent: {log.searchedBy.slice(0, 8)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-black uppercase text-slate-400">Filters Active</p>
                        <p className="text-[8px] font-bold text-slate-500 uppercase">{log.filters?.type || 'Any'} • {log.filters?.city || 'Global'}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary opacity-0 group-hover:opacity-100">
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {logs.length === 0 && (
                  <div className="py-20 text-center text-slate-300 uppercase text-[10px] font-black tracking-widest">
                    No search logs identified.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <SchoolReviewDrawer 
        school={selectedSchool} 
        open={isReviewOpen} 
        onOpenChange={setIsReviewOpen}
        onRefresh={() => { setResults(prev => prev.filter(s => s.name !== selectedSchool?.name)); }}
      />
    </div>
  );
}
