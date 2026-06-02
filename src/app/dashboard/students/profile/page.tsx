"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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
  Target,
  ChevronRight,
  Info,
  Settings2,
  Trash2,
  MoreVertical
} from "lucide-react";
import Link from "next/link";
import { StudentTimeline } from "@/components/students/StudentTimeline";
import { StudentNotes } from "@/components/students/StudentNotes";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentTasks } from "@/components/students/StudentTasks";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentApplications } from "@/components/students/StudentApplications";
import { DocumentChecklist } from "@/components/students/DocumentChecklist";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import { formatDateSafe, cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";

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
 * Optimized for full-width display with metadata tucked into a side sheet.
 */
function StudentProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  
  const { students, updateStudent, deleteStudent, loading: studentLoading } = useStudents();
  const { institutes: schools } = useInstitutes();
  const { pipelineStages } = useSettings();
  const { activities, logActivity } = useActivities(id || "");
  const { tasks } = useTasks(id || "");
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  
  const [student, setStudent] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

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

  const handlePurge = async () => {
    if (!id) return;
    if (!confirm("CRITICAL: Permanent removal of this dossier from the registry? This cannot be undone.")) return;
    
    try {
      await deleteStudent(id);
      toast({ title: "Dossier Purged", description: "Record has been successfully removed from the central registry." });
      router.replace('/dashboard/students');
    } catch (e) {
      toast({ variant: "destructive", title: "Purge Failed", description: "The node could not be decommissioned." });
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

  const MetadataPanel = () => (
    <div className="space-y-6">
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
      
      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex gap-3">
        <Info className="w-4 h-4 text-blue-600 shrink-0" />
        <p className="text-[9px] text-blue-700 font-bold uppercase leading-relaxed">
          System ID: <span className="font-mono">{student.id}</span><br />
          Last Synchronized: {formatDateSafe(student.updatedAt, 'MMM d, HH:mm')}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full shrink-0 mt-1">
            <Link href="/dashboard/students">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <Sheet open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <SheetTrigger asChild>
                  <button className="text-2xl font-black tracking-tighter text-foreground truncate uppercase hover:text-primary transition-colors text-left group flex items-center gap-2">
                    {student.name}
                    <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                  </button>
                </SheetTrigger>
                <SheetContent className="sm:max-w-[450px] overflow-y-auto">
                  <div className="h-1.5 bg-primary absolute top-0 left-0 w-full" />
                  <SheetHeader className="mt-6 mb-8">
                    <SheetTitle className="text-xl font-black uppercase tracking-tight">Dossier Intelligence</SheetTitle>
                    <SheetDescription className="text-[10px] font-bold uppercase tracking-widest">Comprehensive metadata for {student.name}</SheetDescription>
                  </SheetHeader>
                  <MetadataPanel />
                </SheetContent>
              </Sheet>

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
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto self-start">
          <Button variant="outline" className="flex-1 sm:flex-none gap-2 text-[9px] font-black uppercase tracking-widest h-10 border-slate-200" asChild>
            <a href={`mailto:${student.email}`}>
              <Mail className="w-3.5 h-3.5" />
              Send Email
            </a>
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="h-10 px-3 border-slate-200 shadow-sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl border-none shadow-2xl">
              <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Management Console</DropdownMenuLabel>
              <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setIsEditOpen(true); }} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                <Settings2 className="w-4 h-4 text-primary" /> Edit Metadata
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.print()} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer">
                <FileText className="w-4 h-4 text-slate-600" /> Export Profile
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handlePurge} className="gap-2 font-bold uppercase text-[10px] p-3 cursor-pointer text-destructive focus:text-destructive">
                    <Trash2 className="w-4 h-4" /> Purge Record
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="w-full">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-8 overflow-x-auto scrollbar-hide">
            <TabsTrigger value="overview" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
              Full Details & Metadata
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
              Observations
            </TabsTrigger>
            <TabsTrigger value="tasks" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
              <ListTodo className="w-3.5 h-3.5 mr-2" />
              Directives
            </TabsTrigger>
            <TabsTrigger value="chat" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
              <MessageSquare className="w-3.5 h-3.5 mr-2" />
              Messaging
            </TabsTrigger>
            <TabsTrigger value="timeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
              <History className="w-3.5 h-3.5 mr-2" />
              History
            </TabsTrigger>
          </TabsList>
          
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
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">System Registry Info</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Profile UUID</span>
                    <span className="text-[10px] font-mono font-black text-slate-900 uppercase">{student.id}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Assigned Hub</span>
                    <span className="text-[10px] font-black text-slate-900 uppercase">{student.branch || "Head Office"}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Last Registry Pulse</span>
                    <span className="text-[10px] font-black text-slate-900 uppercase">{formatDateSafe(student.updatedAt, 'MMM d, HH:mm')}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b py-3 px-6 flex flex-row items-center justify-between">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Path Summary</CardTitle>
                <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-200">Authorized View</Badge>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Target University</p>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-primary/60" />
                      <span className="text-sm font-black uppercase">{student.university || "TBD"}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Programme</p>
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4 text-primary/60" />
                      <span className="text-sm font-black uppercase">{student.program || "TBD"}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Intake</p>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary/60" />
                      <span className="text-sm font-black uppercase">{student.intake || "TBD"}</span>
                    </div>
                  </div>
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

          <TabsContent value="timeline" className="mt-0">
            <StudentTimeline 
              activities={activities} 
              onLogActivity={(type, title, description) => logActivity({ studentId: id, type, title, description })} 
            />
          </TabsContent>
        </Tabs>
      </div>

      <EditStudentDialog 
        student={student} 
        open={isEditOpen} 
        onOpenChange={setIsEditOpen} 
      />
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
