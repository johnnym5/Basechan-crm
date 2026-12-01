"use client";

import { useState, useMemo } from "react";
import { useInstitutes } from "@/hooks/useInstitutes";
import { useStudents } from "@/hooks/useStudents";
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
  Sparkles,
  Loader2,
  Info,
  BookOpen,
  Clock,
  FileSearch,
  LayoutGrid,
  Plus,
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
import { StudentProgramsWorkspace } from "@/components/student-portal/StudentProgramsWorkspace";
import { toggleShortlistedProgram } from "@/lib/student-portal/programs";
import { useLinkedPortalStudents } from "@/hooks/useLinkedPortalStudents";
import { PortalStudentPicker } from "@/components/student-portal/PortalStudentPicker";
import { normalizeStudentPrograms, filterStudentPrograms } from "@/lib/student-portal/programs";
import { useUIStore } from "@/store/useUIStore";

/**
 * High-Density Program Finder
 * Matches the Basechan CRM Screenshot for professional recruitment oversight.
 */
function StaffProgramFinderPage() {
  const { institutes, loading } = useInstitutes();
  const { toast } = useToast();
  const { isOnline } = useNetworkStatus();
  const openModal = useUIStore((state) => state.openModal);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [intakeFilter, setIntakeFilter] = useState("all");
  const [fieldFilter, setFieldFilter] = useState("all");
  
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiResult, setAiResult] = useState<DiscoveryOutput | null>(null);
  const [aiFallbackReason, setAiFallbackReason] = useState<string | null>(null);
  const allPrograms = useMemo(() => normalizeStudentPrograms(institutes), [institutes]);

  const filteredPrograms = useMemo(() => {
    return filterStudentPrograms(allPrograms, {
      query: searchQuery,
      country: countryFilter,
      level: levelFilter,
      intake: intakeFilter,
      field: fieldFilter,
    });
  }, [allPrograms, searchQuery, countryFilter, levelFilter, intakeFilter, fieldFilter]);

  const countries = useMemo(() => 
    Array.from(new Set(institutes.map(i => i.country).filter(c => !!c))).sort(),
    [institutes]
  );
  const levels = useMemo(() => Array.from(new Set(allPrograms.map((program) => program.level).filter(Boolean))).sort(), [allPrograms]);
  const fields = useMemo(() => Array.from(new Set(allPrograms.map((program) => program.field).filter(Boolean))).sort(), [allPrograms]);
  const intakes = useMemo(() => Array.from(new Set(allPrograms.flatMap((program) => program.intakeMonths))).sort(), [allPrograms]);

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
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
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
          <Button type="button" className="h-11 rounded-full" onClick={() => openModal("add-application")}>
            <Plus className="mr-2 size-4" />Create application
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
              {levels.map(level => <SelectItem key={level} value={level} className="text-[9px] font-black uppercase">{level}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={fieldFilter} onValueChange={setFieldFilter}>
            <SelectTrigger className="h-10 bg-background border-slate-200 text-[9px] font-black uppercase"><SelectValue placeholder="Field of Study" /></SelectTrigger>
            <SelectContent><SelectItem value="all" className="text-[9px] font-black uppercase">All Fields</SelectItem>{fields.map(field => <SelectItem key={field} value={field} className="text-[9px] font-black uppercase">{field}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={intakeFilter} onValueChange={setIntakeFilter}>
            <SelectTrigger className="h-10 bg-background border-slate-200 text-[9px] font-black uppercase"><SelectValue placeholder="Select Intake" /></SelectTrigger>
            <SelectContent><SelectItem value="all" className="text-[9px] font-black uppercase">All Intakes</SelectItem>{intakes.map(intake => <SelectItem key={intake} value={intake} className="text-[9px] font-black uppercase">{intake}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>
        ) : filteredPrograms.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed rounded-2xl bg-muted/5">
            <p className="text-[10px] font-black uppercase text-slate-400">No matching programs found.</p>
          </div>
        ) : filteredPrograms.map((prog) => (
          <Card key={prog.id} className="border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="w-20 h-20 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shrink-0">
                  <GraduationCap className="w-10 h-10 text-slate-300" />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-black text-primary uppercase leading-tight">{prog.title}</h3>
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {prog.institution}{prog.country && `, ${prog.country}`}{prog.city && ` · ${prog.city}`}
                      </p>
                      {prog.intakeMonths.length > 0 && <p className="text-[9px] font-black text-green-600 uppercase mt-1">Available Intakes: {prog.intakeMonths.join(' · ')}</p>}
                    </div>
                    <Button type="button" variant="outline" className="h-9 rounded-full" onClick={() => openModal("add-application")}>
                      Create application
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 pt-4 border-t border-slate-50">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Duration</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-900 uppercase">{prog.duration || "Not provided"}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Banknote className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Tuition Fee</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-900 uppercase">{prog.tuitionFee || "Not provided"}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <BookOpen className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Application Fee</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-900 uppercase">{prog.applicationFee || "Not provided"}</p>
                    </div>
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

function StudentProgramFinderPage() {
  const { loading, updateStudent } = useStudents();
  const { trustedIdentity, linkedStudents, student, selectedStudentId, setSelectedStudentId } = useLinkedPortalStudents();
  const { toast } = useToast();

  const handleToggleShortlist = async (programId: string) => {
    if (!student) return;
    const nextIds = toggleShortlistedProgram(student.shortlistedProgramIds || [], programId);
    try {
      await updateStudent(student.id, { shortlistedProgramIds: nextIds });
      toast({ title: nextIds.includes(programId) ? "Program shortlisted" : "Removed from shortlist" });
    } catch {
      toast({ variant: "destructive", title: "Shortlist not saved", description: "Please try again when your local record is available." });
    }
  };

  if (loading) return <div className="flex min-h-48 items-center justify-center text-sm text-slate-500"><Loader2 className="mr-2 size-4 animate-spin" />Loading your profile</div>;
  if (!student) return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><GraduationCap className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Student profile not linked</h1><p className="mt-2 text-sm text-slate-600">Your sign-in email is not linked to a student record yet. Please contact your adviser.</p></div>;

  return <div className="space-y-4"><PortalStudentPicker students={linkedStudents} value={selectedStudentId} onChange={setSelectedStudentId} /><StudentProgramsWorkspace student={student} onToggleShortlist={handleToggleShortlist} readOnly={trustedIdentity?.role === "parent"} /></div>;
}

export default function ProgramFinderPage() {
  const { trustedIdentity } = useAuth();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";
  return isPortalUser ? <StudentProgramFinderPage /> : <StaffProgramFinderPage />;
}
