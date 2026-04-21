
"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useStudents } from "@/hooks/useStudents";
import { useActivities } from "@/hooks/useActivities";
import { useTasks } from "@/hooks/useTasks";
import { useSettings } from "@/hooks/useSettings";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Calendar, 
  Plus,
  Globe,
  ShieldCheck,
  Building2,
  Zap,
  CheckCircle2,
  History,
  FileText,
  ListTodo,
  StickyNote,
  AlertCircle,
  Activity as PulseIcon,
  UserCircle,
  WalletCards,
  MessageSquare,
  LayoutGrid,
  X,
  Briefcase,
  Sparkles,
  Loader2,
  ExternalLink,
  Target
} from "lucide-react";
import Link from "next/link";
import { StudentTimeline } from "@/components/students/StudentTimeline";
import { StudentNotes } from "@/components/students/StudentNotes";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentTasks } from "@/components/students/StudentTasks";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentApplications } from "@/components/students/StudentApplications";
import { DocumentChecklist } from "@/components/students/DocumentChecklist";
import { formatDateSafe, cn } from "@/lib/utils";
import { discoverCourses, type DiscoveryOutput } from "@/ai/flows/course-discovery-flow";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const AGENCY_SERVICES = [
  "Application Service Charge",
  "Proof of Funds (POF)",
  "Statement of Purpose (SOP)",
  "Visa Application Charge",
  "Accommodation",
  "Airport Pickup",
  "Pre-generated Files for Import",
  "Lead Generation"
];

/**
 * Student Profile View
 * Comprehensive view of student record, applications, and activity history.
 */
function StudentProfileContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  
  const { students, updateStudent, loading: studentLoading } = useStudents();
  const { institutes: schools } = useInstitutes();
  const { pipelineStages } = useSettings();
  const { activities, logActivity } = useActivities(id || "");
  const { tasks } = useTasks(id || "");
  const { toast } = useToast();
  
  const [student, setStudent] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [recommendations, setRecommendations] = useState<DiscoveryOutput['recommendations']>([]);

  useEffect(() => {
    if (id && students.length > 0) {
      const found = students.find(s => s.id === id);
      if (found) setStudent(found);
    }
  }, [students, id]);

  const financialMetrics = useMemo(() => {
    if (!student) return null;
    const required = student.pofRequired || 0;
    const current = student.pofCurrent || 0;
    const deficit = Math.max(required - current, 0);
    const coverage = required > 0 ? Math.min(Math.round((current / required) * 100), 100) : 0;
    return { required, current, deficit, coverage };
  }, [student]);

  const handleStatusChange = async (newStatus: string) => {
    if (!id) return;
    await updateStudent(id, { status: newStatus as any });
  };

  const handleAddService = async (service: string) => {
    if (!student || !id) return;
    const tags = student.tags || [];
    if (tags.includes(service)) return;
    
    await updateStudent(id, { tags: [...tags, service] });
    toast({ title: "Service Assigned", description: `${service} has been added to the profile.` });
  };

  const handleRemoveService = async (service: string) => {
    if (!student || !id) return;
    const tags = (student.tags || []).filter((t: string) => t !== service);
    await updateStudent(id, { tags });
  };

  const handleAISmartScan = async () => {
    if (!student) return;
    setIsScanning(true);
    try {
      const query = `Find the best master's or bachelor's programs for ${student.name} who is interested in ${student.program || 'academic studies'}. Their target country is ${student.country}. Consider their background: ${student.notes || 'standard background'}.`;
      
      const result = await discoverCourses({
        query,
        availableSchools: schools
      });
      
      setRecommendations(result.recommendations);
      toast({
        title: "Scan Complete",
        description: `Found ${result.recommendations.length} optimal academic matches.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Intelligence Fault",
        description: "Could not establish connection to the discovery node.",
      });
    } finally {
      setIsScanning(false);
    }
  };

  if (!id) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
        <AlertCircle className="w-12 h-12 text-slate-300" />
        <p className="text-slate-500 font-black uppercase tracking-widest text-xs">No Student Identified</p>
        <Button asChild variant="outline" className="font-black uppercase text-[10px] h-10 px-6">
          <Link href="/dashboard/students">Return to Student List</Link>
        </Button>
      </div>
    );
  }

  if (studentLoading || !student) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em] mt-4">Accessing Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full shrink-0 mt-1">
            <Link href="/dashboard/students">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black tracking-tighter text-foreground truncate uppercase">{student.name}</h1>
              <Select value={student.status} onValueChange={handleStatusChange}>
                <SelectTrigger className="h-7 w-32 text-[9px] font-black uppercase bg-primary/10 text-primary border-none shadow-none focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pipelineStages.map(s => (
                    <SelectItem key={s} value={s} className="text-[9px] font-black uppercase">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">ID: {student.id.slice(0, 8)}</span>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 gap-2 text-[9px] font-black uppercase border-slate-200 bg-background shadow-sm hover:border-primary/30">
                    <Briefcase className="w-3 h-3 text-primary" />
                    Assign Service
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 p-2 rounded-xl border-none shadow-2xl">
                  <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Available Services</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {AGENCY_SERVICES.map(service => (
                    <DropdownMenuItem 
                      key={service} 
                      className="text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer"
                      onClick={() => handleAddService(service)}
                    >
                      {service}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex flex-wrap gap-1.5">
                {(student.tags || []).map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="text-[8px] font-black uppercase h-7 px-2.5 bg-blue-50 text-blue-700 border-blue-100 flex items-center gap-1.5">
                    {tag}
                    <button 
                      onClick={() => handleRemoveService(tag)}
                      className="hover:text-red-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {(student.tags?.length === 0 || !student.tags) && (
                  <span className="text-[9px] font-bold text-slate-300 italic uppercase">No services identified</span>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto self-start">
          <Button variant="outline" className="flex-1 sm:flex-none gap-2 text-[9px] font-black uppercase tracking-widest h-10 border-slate-200" asChild>
            <a href={`mailto:${student.email}`}>
              <Mail className="w-3.5 h-3.5" />
              Send Email
            </a>
          </Button>
          <Button className="flex-1 sm:flex-none gap-2 text-[9px] font-black uppercase tracking-widest h-10 shadow-lg shadow-primary/20" onClick={() => window.print()}>
            <FileText className="w-3.5 h-3.5" />
            Export Profile
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
          <Card className="border-none shadow-sm overflow-hidden bg-card">
            <CardHeader className="pb-3 px-6 bg-muted/30 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                Profile Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                    <PulseIcon className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-900">Active Node</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase">System Verified</p>
                  </div>
                </div>
                <Badge className="bg-green-600 text-white text-[7px] font-black uppercase px-1.5 h-4">Active</Badge>
              </div>

              {financialMetrics && (
                <div className="p-4 rounded-xl border-2 border-dashed border-primary/10 bg-primary/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <WalletCards className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-primary">Financial Balance</span>
                    </div>
                    <Badge variant="outline" className={cn(
                      "text-[8px] font-black uppercase border-none",
                      financialMetrics.deficit > 0 ? "text-red-600 bg-red-50" : "text-green-600 bg-green-50"
                    )}>
                      {financialMetrics.deficit > 0 ? "GAP IDENTIFIED" : "CLEARED"}
                    </Badge>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-black">
                      <span className="text-muted-foreground uppercase">Coverage</span>
                      <span className="text-primary">{financialMetrics.coverage}%</span>
                    </div>
                    <Progress value={financialMetrics.coverage} className="h-1.5" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-primary/10">
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase">Required</p>
                      <p className="text-xs font-black">£{financialMetrics.required.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase">Shortfall</p>
                      <p className={cn("text-xs font-black", financialMetrics.deficit > 0 ? "text-red-600" : "text-green-600")}>
                        £{financialMetrics.deficit.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Assigned Counselor</p>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <UserCircle className="w-4 h-4 text-slate-400" />
                    {student.counselorName || "Unassigned"}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Region</p>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Globe className="w-4 h-4 text-slate-400" />
                    {student.branch || "Head Office"}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-dashed">
                <div className="flex items-center gap-2 text-primary">
                  <Building2 className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Selected Path</span>
                </div>
                <p className="text-sm font-black mt-1 uppercase">{student.program || "TBD"}</p>
                <p className="text-[10px] text-muted-foreground font-bold mt-0.5 uppercase">Intake: {student.intake}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b py-3 px-6">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <ListTodo className="w-3.5 h-3.5" />
                Open Tasks
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              {tasks.filter(t => t.status === 'pending').length > 0 ? (
                tasks.filter(t => t.status === 'pending').map(task => (
                  <div key={task.id} className="p-3 rounded-xl border bg-slate-50/50 flex gap-3 items-start group hover:border-primary/30 transition-colors">
                    <div className={cn("w-1 h-8 rounded-full mt-0.5", task.priority === 'High' ? 'bg-red-500' : 'bg-primary/40')} />
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-none uppercase">{task.title}</p>
                      <p className="text-[9px] font-black uppercase text-slate-400 mt-1.5 flex items-center gap-1.5">
                        <Calendar className="w-2.5 h-2.5" />
                        Due: {formatDateSafe(task.dueDate, 'MMM d')}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 border-2 border-dashed rounded-xl">
                  <CheckCircle2 className="w-8 h-8 text-slate-100 mx-auto mb-2" />
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tasks Cleared</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 order-1 lg:order-2">
          <Tabs defaultValue="timeline" className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-8 overflow-x-auto scrollbar-hide">
              <TabsTrigger value="timeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <History className="w-3.5 h-3.5 mr-2" />
                History
              </TabsTrigger>
              <TabsTrigger value="intelligence" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 mr-2 text-primary" />
                Intelligence
              </TabsTrigger>
              <TabsTrigger value="overview" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                Details
              </TabsTrigger>
              <TabsTrigger value="applications" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <LayoutGrid className="w-3.5 h-3.5 mr-2" />
                Applications
              </TabsTrigger>
              <TabsTrigger value="documents" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <FileText className="w-3.5 h-3.5 mr-2" />
                Vault
              </TabsTrigger>
              <TabsTrigger value="notes" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <StickyNote className="w-3.5 h-3.5 mr-2" />
                Notes
              </TabsTrigger>
              <TabsTrigger value="tasks" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <ListTodo className="w-3.5 h-3.5 mr-2" />
                Tasks
              </TabsTrigger>
              <TabsTrigger value="chat" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <MessageSquare className="w-3.5 h-3.5 mr-2" />
                Chat
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="timeline" className="mt-0">
              <StudentTimeline 
                activities={activities} 
                onLogActivity={(type, title, description) => logActivity({ studentId: id, type, title, description })} 
              />
            </TabsContent>

            <TabsContent value="intelligence" className="mt-0 space-y-6">
              <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-10"><Sparkles className="w-24 h-24" /></div>
                <CardHeader>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg font-black uppercase tracking-widest text-primary">Smart Course Discovery</CardTitle>
                      <CardDescription className="text-slate-400 text-[10px] font-bold uppercase mt-1">AI-assisted mapping of student profile to institutional database.</CardDescription>
                    </div>
                    <Button 
                      onClick={handleAISmartScan} 
                      disabled={isScanning}
                      className="bg-primary hover:bg-primary/90 font-black uppercase text-[10px] tracking-widest h-11 px-6 shadow-lg shadow-primary/20"
                    >
                      {isScanning ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                      {isScanning ? "Scanning Database..." : "Initiate Smart Scan"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendations.length > 0 ? recommendations.map((rec, i) => (
                      <div key={i} className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
                        <div className="flex items-center justify-between mb-3">
                          <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black uppercase h-5">{rec.source}</Badge>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400">Match:</span>
                            <span className="text-sm font-black text-green-400">{rec.matchScore}%</span>
                          </div>
                        </div>
                        <h4 className="text-sm font-black uppercase text-white group-hover:text-primary transition-colors">{rec.programTitle}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">{rec.schoolName}</p>
                        <p className="text-[11px] text-slate-300 mt-4 leading-relaxed line-clamp-3 italic">"{rec.reason}"</p>
                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3.5 h-3.5 text-slate-500" />
                            <span className="text-[9px] font-black uppercase text-slate-400">{rec.location}</span>
                          </div>
                          {rec.website && (
                            <a href={rec.website} target="_blank" className="text-primary hover:underline text-[9px] font-black uppercase flex items-center gap-1">
                              View Site <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    )) : (
                      <div className="col-span-2 py-20 text-center border-2 border-dashed border-white/10 rounded-3xl">
                        <Target className="w-12 h-12 text-white/5 mx-auto mb-4" />
                        <p className="text-xs font-black uppercase text-slate-500 tracking-[0.2em]">Ready for intelligence scan</p>
                        <p className="text-[9px] text-slate-600 uppercase font-bold mt-2">Analyze candidate profile for optimal academic alignment.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="overview" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-none shadow-sm bg-card overflow-hidden">
                  <CardHeader className="bg-muted/30 border-b py-3 px-6">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Contact Methods</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-5">
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Email Address</p>
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-primary" />
                        <span className="text-sm font-bold text-slate-900">{student.email}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Phone Number</p>
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-primary" />
                        <span className="text-sm font-bold text-slate-900">{student.phone}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Nationality</p>
                      <div className="flex items-center gap-3">
                        <Globe className="w-4 h-4 text-primary" />
                        <span className="text-sm font-bold text-slate-900 uppercase">{student.country}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-card overflow-hidden">
                  <CardHeader className="bg-muted/30 border-b py-3 px-6">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">System Info</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase">Profile ID</span>
                      <span className="text-[10px] font-mono font-black text-slate-900 uppercase">{student.id.slice(0, 12)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase">Assigned Hub</span>
                      <span className="text-[10px] font-black text-slate-900 uppercase">{student.branch || "Head Office"}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-[10px] font-black text-slate-400 uppercase">Last Interaction</span>
                      <span className="text-[10px] font-black text-slate-900 uppercase">{formatDateSafe(student.updatedAt, 'MMM d, HH:mm')}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-none shadow-sm bg-card overflow-hidden">
                <CardHeader className="bg-muted/30 border-b py-3 px-6 flex flex-row items-center justify-between">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Recent Applications</CardTitle>
                  <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-200">Active</Badge>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-50">
                    {(student.applications || []).length > 0 ? (
                      student.applications.map((app: any) => (
                        <div key={app.id} className="flex items-center justify-between p-4 hover:bg-slate-50/50 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-black text-slate-900 uppercase">{app.university}</p>
                              <p className="text-[10px] font-medium text-slate-500 uppercase">{app.program}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className={cn(
                            "text-[8px] font-black uppercase border-none px-2",
                            app.status === 'Unconditional Offer' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                          )}>{app.status}</Badge>
                        </div>
                      ))
                    ) : (
                      <div className="py-12 text-center text-slate-400">
                        <PulseIcon className="w-8 h-8 mx-auto opacity-10 mb-2" />
                        <p className="text-[10px] italic uppercase font-black">No active applications identified.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="applications" className="mt-0">
              <StudentApplications student={student} />
            </TabsContent>

            <TabsContent value="documents" className="mt-0 space-y-8">
              <DocumentChecklist studentName={student.name} />
              <StudentDocuments studentId={id} />
            </TabsContent>

            <TabsContent value="notes" className="mt-0">
              <StudentNotes studentId={id} />
            </TabsContent>

            <TabsContent value="tasks" className="mt-0">
              <StudentTasks studentId={id} />
            </TabsContent>

            <TabsContent value="chat" className="mt-0">
              <StudentChat studentId={id} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense fallback={
      <div className="h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Restoring Session...</p>
        </div>
      </div>
    }>
      <StudentProfileContent />
    </Suspense>
  );
}
