
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  Building2, 
  Shield, 
  Plus,
  Minus,
  Trash2,
  History,
  ShieldAlert,
  UserCog,
  UserPlus,
  Megaphone,
  Bell,
  AlertTriangle,
  Layers,
  MapPin,
  Globe,
  Database,
  Users,
  CheckCircle2,
  Loader2,
  Zap,
  RefreshCw,
  Activity,
  ChevronRight,
  MoreVertical,
  Target,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  MessageSquare,
  Lock,
  Globe2,
  Workflow,
  Scale,
  GraduationCap,
  Handshake,
  Key,
  X,
  Search,
  Filter
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { collection, query, orderBy, limit, doc, onSnapshot, deleteDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useNotices } from "@/hooks/useNotices";
import { useSettings } from "@/hooks/useSettings";
import { cn, formatDateSafe } from "@/lib/utils";
import { EditStaffDialog } from "@/components/settings/EditStaffDialog";
import { AddStaffDialog } from "@/components/settings/AddStaffDialog";
import { DataMigrationHub } from "@/components/settings/DataMigrationHub";
import { dataIngestionService } from "@/services/data-ingestion-service";
import { createBatchStaffAccount } from "@/services/batch-user-service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

const PROVISIONING_LIST = [
  "effiong.basechaninternational@gmail.com",
  "cletus.basechaninternational@gmail.com",
  "peter.basechaninternational@gmail.com",
  "feridu.basechaninternational@gmail.com",
  "ituaje.basechaninternational@gmail.com",
  "collins@basechaninternational.com",
  "izunyon.basechaninternational@gmail.com",
  "nwaiwu.basechaninternational@gmail.com",
  "ossaibasechaninternational@gmail.com"
];

export default function SettingsPage() {
  const { toast } = useToast();
  const { isAdmin, profile } = useAuth();
  const { addNotice } = useNotices();
  const { settings, updateSettings, pipelineStages } = useSettings();
  
  const [users, setUsers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isProvisioning, setIsProvisioning] = useState(false);
  
  const [registryFilter, setRegistryFilter] = useState<"all" | "admin" | "staff" | "partner" | "student">("all");
  const [registrySearch, setRegistrySearch] = useState("");
  const [newStageInput, setNewStageInput] = useState("");
  
  // Notice Form State
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeType, setNoticeType] = useState<'info' | 'warning' | 'critical'>("info");
  const [noticeTarget, setNoticeTarget] = useState<'all' | 'staff' | 'student'>("all");

  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  // Branch Form State
  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchLoc, setNewBranchLoc] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    const colRefUsers = collection(db, "users");
    const unsubStaff = onSnapshot(colRefUsers, (snap) => {
      setUsers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const colRefBranches = collection(db, "branches");
    const unsubBranches = onSnapshot(colRefBranches, (snap) => {
      setBranches(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubStaff();
      unsubBranches();
    };
  }, [isAdmin]);

  const handleGlobalSync = async () => {
    setIsSyncing(true);
    try {
      toast({ title: "Global Sync Initialized", description: "Fetching registries from UK, Canada, and OSM..." });
      const ukCount = await dataIngestionService.syncUKRegistry();
      const caCount = await dataIngestionService.syncCanadaRegistry();
      const osmCount = await dataIngestionService.syncOSMRegistry();
      toast({ title: "Sync Protocol Complete", description: `Ingested ${ukCount + caCount + osmCount} dossiers.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Protocol Fault", description: "Node sync failed." });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddBranch = async () => {
    if (!newBranchName || !newBranchLoc) return;
    const id = crypto.randomUUID();
    await setDoc(doc(db, "branches", id), {
      id,
      name: newBranchName,
      location: newBranchLoc,
      agencyId: 'BSI_GLOBAL_DEFAULT'
    });
    setNewBranchName("");
    setNewBranchLoc("");
    toast({ title: "Hub Registered", description: `${newBranchName} added to the agency network.` });
  };

  const handleDeleteBranch = async (id: string) => {
    await deleteDoc(doc(db, "branches", id));
    toast({ variant: "destructive", title: "Hub Decommissioned", description: "Branch node removed." });
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`CRITICAL: Permanent removal of ${name} from the registry? This cannot be undone.`)) return;
    try {
      await deleteDoc(doc(db, "users", id));
      toast({ variant: "destructive", title: "Identity Purged", description: "User record removed from registry." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Fault", description: "Could not remove user record." });
    }
  };

  const handleToggleUserStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await updateDoc(doc(db, "users", id), { 
        status: nextStatus, 
        updatedAt: Date.now() 
      });
      toast({ title: "Status Protocol Updated", description: `Account is now ${nextStatus}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Fault", description: "Could not update user status." });
    }
  };

  const handleCreateNotice = async () => {
    if (!noticeTitle || !noticeContent) return;
    setLoading(true);
    try {
      await addNotice({
        title: noticeTitle,
        content: noticeContent,
        type: noticeType,
        target: noticeTarget,
        agencyId: 'BSI_GLOBAL_DEFAULT'
      });
      setNoticeTitle("");
      setNoticeContent("");
      toast({ title: "Broadcast Transmitted", description: "Notice is now live across the terminal." });
    } finally {
      setLoading(false);
    }
  };

  const handleProvisionStaff = async () => {
    if (!confirm("Initialize batch provisioning for authorized counselors?")) return;
    setIsProvisioning(true);
    let successCount = 0;
    try {
      for (const email of PROVISIONING_LIST) {
        const res = await createBatchStaffAccount(email);
        if (res.success) successCount++;
      }
      toast({ title: "Provisioning Complete", description: `Successfully established ${successCount} personnel nodes.` });
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleAddStage = async () => {
    if (!newStageInput.trim()) return;
    if (pipelineStages.includes(newStageInput.trim())) {
      toast({ variant: "destructive", title: "Protocol Duplicate", description: "This stage already exists in the pipeline." });
      return;
    }
    const updatedStages = [...pipelineStages, newStageInput.trim()];
    await updateSettings({ pipelineStages: updatedStages });
    setNewStageInput("");
    toast({ title: "Protocol Updated", description: `Added "${newStageInput}" to admissions pipeline.` });
  };

  const handleRemoveStage = async (stage: string) => {
    if (pipelineStages.length <= 1) {
      toast({ variant: "destructive", title: "Minimum Requirement", description: "The pipeline must contain at least one clinical stage." });
      return;
    }
    const updatedStages = pipelineStages.filter(s => s !== stage);
    await updateSettings({ pipelineStages: updatedStages });
    toast({ variant: "destructive", title: "Protocol Removed", description: `Stage "${stage}" decommissioned.` });
  };

  const updateSetting = async (key: string, value: any) => {
    await updateSettings({ [key]: value });
    toast({ title: "Protocol Optimized", description: `System setting "${key}" synchronized.` });
  };

  const matchesSearch = (u: any) => {
    const q = registrySearch.toLowerCase();
    return (u.fullName || u.name || "").toLowerCase().includes(q) ||
           (u.email || "").toLowerCase().includes(q) ||
           (u.username || "").toLowerCase().includes(q) ||
           (u.organisationName || "").toLowerCase().includes(q);
  };

  // Registry Split Protocol
  const adminMembers = users.filter(u => ['superadmin', 'admin'].includes(u.role) && matchesSearch(u));
  const staffMembers = users.filter(u => ['counselor', 'operations', 'finance', 'staff', 'teacher'].includes(u.role) && matchesSearch(u));
  const partnerMembers = users.filter(u => ['agent', 'sub-agent'].includes(u.role) && matchesSearch(u));
  const studentMembers = users.filter(u => u.role === 'student' && matchesSearch(u));

  if (!isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Authorization Required</div>;

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Agency Control Center</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">basechan crm Terminal Governance & Protocols</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline"
            onClick={handleProvisionStaff} 
            disabled={isProvisioning}
            className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-border"
          >
            {isProvisioning ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            Batch Provision
          </Button>
          <Button 
            onClick={handleGlobalSync} 
            disabled={isSyncing}
            className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-xl shadow-primary/20"
          >
            {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            Registry Sync
          </Button>
        </div>
      </div>

      <Tabs defaultValue="agency" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-6 mb-8 overflow-x-auto scrollbar-hide flex flex-nowrap">
          <TabsTrigger value="agency" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest shrink-0">Hub & Personnel</TabsTrigger>
          <TabsTrigger value="recruitment" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest shrink-0">Funnel Logic</TabsTrigger>
          <TabsTrigger value="communications" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest shrink-0">Transmissions</TabsTrigger>
          <TabsTrigger value="financials" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest shrink-0">Ledger & Gateway</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest shrink-0">Compliance</TabsTrigger>
          <TabsTrigger value="migration" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest shrink-0">Migration</TabsTrigger>
        </TabsList>

        <TabsContent value="agency" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  Global Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400">Agency Name</Label>
                    <Input defaultValue="basechan crm" className="h-11 font-black bg-muted/20 border-none" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400">Authorized Support Email</Label>
                    <Input defaultValue="support@basechancrm.com" className="h-11 font-black bg-muted/20 border-none" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  Branch Registry
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Input placeholder="Branch Name" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} className="h-10 text-xs font-bold" />
                    <Input placeholder="Location" value={newBranchLoc} onChange={(e) => setNewBranchLoc(e.target.value)} className="h-10 text-xs font-bold" />
                    <Button onClick={handleAddBranch} className="w-full h-10 font-black uppercase text-[10px] tracking-widest">Register Hub</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
             <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-card p-4 rounded-2xl border shadow-sm">
                <div className="flex items-center gap-4 w-full md:w-auto">
                   <Filter className="w-4 h-4 text-primary" />
                   <Select value={registryFilter} onValueChange={(v: any) => setRegistryFilter(v)}>
                      <SelectTrigger className="h-10 w-full md:w-56 font-black uppercase text-[10px] border-none bg-muted/30">
                         <SelectValue placeholder="Filter Registry" />
                      </SelectTrigger>
                      <SelectContent>
                         <SelectItem value="all" className="text-[10px] font-black uppercase">Unified Registry (All)</SelectItem>
                         <SelectItem value="admin" className="text-[10px] font-black uppercase">Administrators Only</SelectItem>
                         <SelectItem value="staff" className="text-[10px] font-black uppercase">Operational Staff</SelectItem>
                         <SelectItem value="partner" className="text-[10px] font-black uppercase">Recruitment Partners</SelectItem>
                         <SelectItem value="student" className="text-[10px] font-black uppercase">Student Accounts</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="relative w-full md:w-80">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                   <Input 
                      placeholder="Search identity or email..." 
                      className="pl-9 h-10 border-none bg-muted/30 font-bold text-xs" 
                      value={registrySearch}
                      onChange={(e) => setRegistrySearch(e.target.value)}
                   />
                </div>
             </div>

            <div className="grid grid-cols-1 gap-8">
              {/* ADMINISTRATOR REGISTRY */}
              {(registryFilter === 'all' || registryFilter === 'admin') && (
                <Card className="border-none shadow-sm bg-card overflow-hidden animate-in fade-in">
                  <CardHeader className="bg-slate-900 text-white border-b flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-primary" />
                        Administrative Command Registry
                      </CardTitle>
                      <CardDescription className="text-[8px] font-bold uppercase tracking-widest text-slate-400">Highest authority nodes & system owners</CardDescription>
                    </div>
                    <Button size="sm" onClick={() => setIsAddStaffOpen(true)} className="gap-2 font-black uppercase text-[10px] h-9 bg-primary">
                      <UserPlus className="w-3.5 h-3.5" /> New Admin
                    </Button>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/10">
                          <TableHead className="text-[9px] font-black uppercase">Administrator</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Login ID</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Status</TableHead>
                          <TableHead className="text-right text-[9px] font-black uppercase">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {adminMembers.map(member => (
                          <TableRow key={member.id} className="hover:bg-muted/5">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-black text-[10px]">
                                  {member.role === 'superadmin' ? 'SA' : 'AD'}
                                </div>
                                <div className="flex flex-col">
                                  <p className="text-xs font-black uppercase">{member.fullName || member.name}</p>
                                  <p className="text-[8px] font-medium text-slate-400">{member.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-center font-mono text-[10px] text-slate-500">{member.username}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className={cn(
                                "text-[7px] font-black uppercase px-2 h-4 border-none",
                                member.status === 'Active' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                              )}>
                                {member.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary"><MoreVertical className="w-4 h-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl border-none shadow-2xl">
                                  <DropdownMenuItem onClick={() => { setSelectedStaff(member); setIsEditStaffOpen(true); }} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    <UserCog className="w-3.5 h-3.5 mr-2" /> Edit Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleToggleUserStatus(member.id, member.status)} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    {member.status === 'Active' ? <><X className="w-3.5 h-3.5 mr-2" /> Disable Account</> : <><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Enable Account</>}
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleDeleteUser(member.id, member.fullName || member.name)} className="text-[10px] font-black uppercase tracking-widest text-destructive focus:text-destructive rounded-lg cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Account
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              {/* OPERATIONAL STAFF REGISTRY */}
              {(registryFilter === 'all' || registryFilter === 'staff') && (
                <Card className="border-none shadow-sm bg-card overflow-hidden animate-in fade-in">
                  <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        Agency Personnel Hub
                      </CardTitle>
                      <CardDescription className="text-[8px] font-bold uppercase tracking-widest">Counselors, Finance, and Operations nodes</CardDescription>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setIsAddStaffOpen(true)} className="gap-2 font-black uppercase text-[10px] h-9 border-border">
                      <UserPlus className="w-3.5 h-3.5" /> Register Staff
                    </Button>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-[9px] font-black uppercase">Personnel</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Login ID</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Status</TableHead>
                          <TableHead className="text-right text-[9px] font-black uppercase">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {staffMembers.map(member => (
                          <TableRow key={member.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <p className="text-xs font-black uppercase">{member.fullName || member.name}</p>
                                <p className="text-[9px] font-bold text-muted-foreground">{member.email}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-center font-mono text-[10px] text-slate-500">{member.username}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className={cn(
                                "text-[7px] font-black uppercase px-2 h-4 border-none",
                                member.status === 'Active' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                              )}>
                                {member.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary"><MoreVertical className="w-4 h-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl border-none shadow-2xl">
                                  <DropdownMenuItem onClick={() => { setSelectedStaff(member); setIsEditStaffOpen(true); }} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    <UserCog className="w-3.5 h-3.5 mr-2" /> Edit Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleToggleUserStatus(member.id, member.status)} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    {member.status === 'Active' ? <><X className="w-3.5 h-3.5 mr-2" /> Disable Account</> : <><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Enable Account</>}
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleDeleteUser(member.id, member.fullName || member.name)} className="text-[10px] font-black uppercase tracking-widest text-destructive focus:text-destructive rounded-lg cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Account
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              {/* PARTNER REGISTRY */}
              {(registryFilter === 'all' || registryFilter === 'partner') && (
                <Card className="border-none shadow-sm bg-card overflow-hidden animate-in fade-in">
                  <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                        <Handshake className="w-4 h-4 text-primary" />
                        Recruitment Partners
                      </CardTitle>
                      <CardDescription className="text-[8px] font-bold uppercase tracking-widest">External agents and sub-agency dossiers</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setIsAddStaffOpen(true)} className="gap-2 font-black uppercase text-[10px] h-9 border-border">
                      <Plus className="w-3.5 h-3.5" /> Add Partner
                    </Button>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-[9px] font-black uppercase">Partner Name</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Login ID</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Status</TableHead>
                          <TableHead className="text-right text-[9px] font-black uppercase">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {partnerMembers.map(member => (
                          <TableRow key={member.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <p className="text-xs font-black uppercase">{member.fullName || member.name}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase">{member.organisationName || "Direct Partner"}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-center font-mono text-[10px] text-slate-500">{member.username}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className={cn(
                                "text-[7px] font-black uppercase px-2 h-4 border-none",
                                member.status === 'Active' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                              )}>
                                {member.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary"><MoreVertical className="w-4 h-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl border-none shadow-2xl">
                                  <DropdownMenuItem onClick={() => { setSelectedStaff(member); setIsEditStaffOpen(true); }} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    <UserCog className="w-3.5 h-3.5 mr-2" /> Edit Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleToggleUserStatus(member.id, member.status)} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    {member.status === 'Active' ? <><X className="w-3.5 h-3.5 mr-2" /> Disable Account</> : <><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Enable Account</>}
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleDeleteUser(member.id, member.fullName || member.name)} className="text-[10px] font-black uppercase tracking-widest text-destructive focus:text-destructive rounded-lg cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Account
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              {/* STUDENT ACCOUNTS */}
              {(registryFilter === 'all' || registryFilter === 'student') && (
                <Card className="border-none shadow-sm bg-card overflow-hidden animate-in fade-in">
                  <CardHeader className="bg-muted/30 border-b">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-primary" />
                      Student Portal Accounts
                    </CardTitle>
                    <CardDescription className="text-[8px] font-bold uppercase tracking-widest">Authorized student login identities</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-[9px] font-black uppercase">Student</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Login ID</TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-center">Status</TableHead>
                          <TableHead className="text-right text-[9px] font-black uppercase">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentMembers.map(member => (
                          <TableRow key={member.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <p className="text-xs font-black uppercase">{member.fullName || member.name}</p>
                                <p className="text-[9px] font-mono text-slate-400">{member.email}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-center font-mono text-[10px] text-slate-500">{member.username}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className={cn(
                                "text-[7px] font-black uppercase px-2 h-4 border-none",
                                member.status === 'Active' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                              )}>
                                {member.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary"><MoreVertical className="w-4 h-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl border-none shadow-2xl">
                                  <DropdownMenuItem onClick={() => { setSelectedStaff(member); setIsEditStaffOpen(true); }} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    <UserCog className="w-3.5 h-3.5 mr-2" /> Edit Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleToggleUserStatus(member.id, member.status)} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                                    {member.status === 'Active' ? <><X className="w-3.5 h-3.5 mr-2" /> Disable Account</> : <><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Enable Account</>}
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleDeleteUser(member.id, member.fullName || member.name)} className="text-[10px] font-black uppercase tracking-widest text-destructive focus:text-destructive rounded-lg cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Account
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="recruitment" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  Admissions Pipeline CRUD
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Input placeholder="New Stage Name" value={newStageInput} onChange={(e) => setNewStageInput(e.target.value)} className="h-10 text-xs font-black uppercase" />
                  <Button size="icon" onClick={handleAddStage} className="shrink-0 h-10 w-10"><Plus className="w-4 h-4" /></Button>
                </div>
                <div className="space-y-2">
                  {pipelineStages.map((stage, idx) => (
                    <div key={stage} className="flex items-center justify-between p-3 bg-slate-50 border rounded-xl">
                      <span className="text-[10px] font-black uppercase text-slate-900">{idx + 1}. {stage}</span>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveStage(stage)} className="size-8 text-slate-300 hover:text-destructive"><Minus className="w-4 h-4" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-primary" />
                  Lead Routing & Balancing
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-xl">
                  <div>
                    <p className="text-xs font-black uppercase text-slate-900">Intake Threshold (Cap)</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Limit applicants per course intake</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Input type="number" defaultValue={50} className="w-20 h-8 text-xs font-black" onBlur={(e) => updateSetting('intakeCap', parseInt(e.target.value))} />
                    <Switch checked={settings?.intakeCapEnabled} onCheckedChange={(val) => updateSetting('intakeCapEnabled', val)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Assignment Algorithm</Label>
                  <Select value={settings?.routingMode} onValueChange={(val) => updateSetting('routingMode', val)}>
                    <SelectTrigger className="h-10 text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual" className="text-[10px] font-black uppercase">Manual Triage</SelectItem>
                      <SelectItem value="round-robin" className="text-[10px] font-black uppercase">Round Robin (Load Balanced)</SelectItem>
                      <SelectItem value="territory" className="text-[10px] font-black uppercase">Territory Mapping (Geo-Based)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="communications" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-card h-fit">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-primary" />
                  Broadcast Node
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <Input placeholder="Notice Title" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} className="h-10 font-bold text-xs" />
                <Textarea placeholder="Payload..." value={noticeContent} onChange={(e) => setNoticeContent(e.target.value)} className="min-h-[100px] text-xs font-medium" />
                <Button onClick={handleCreateNotice} className="w-full h-10 font-black uppercase text-[10px] tracking-widest">Transmit Notice</Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-primary" />
                  Fallback Chains
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="p-4 border rounded-xl bg-slate-50">
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-3">Delivery priority sequence</p>
                  <div className="space-y-2">
                    {['WhatsApp (Priority 1)', 'SMS (Priority 2)', 'Email (Final Fallback)'].map((p, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 bg-white border rounded-lg">
                        <span className="text-[10px] font-black text-primary">#{i+1}</span>
                        <span className="text-[10px] font-bold uppercase">{p}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-black uppercase">Enable Fallback Chain</Label>
                  <Switch checked={settings?.communicationFallbackEnabled} onCheckedChange={(val) => updateSetting('communicationFallbackEnabled', val)} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="financials" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary" />
                  Global Payment Gateway
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <Select value={settings?.paymentGateway} onValueChange={(val) => updateSetting('paymentGateway', val)}>
                  <SelectTrigger className="h-10 text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paystack" className="text-[10px] font-black uppercase">Paystack (Africa Focus)</SelectItem>
                    <SelectItem value="stripe" className="text-[10px] font-black uppercase">Stripe (Global)</SelectItem>
                    <SelectItem value="flywire" className="text-[10px] font-black uppercase">Flywire (Edu Specialized)</SelectItem>
                  </SelectContent>
                </Select>
                <div className="p-4 border border-dashed rounded-xl flex items-center gap-3 text-muted-foreground">
                  <Activity className="w-4 h-4" />
                  <p className="text-[10px] font-bold uppercase">Configure API Keys via environment variables</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Scale className="w-4 h-4 text-primary" />
                  Sub-Agent Commission Profiles
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-[11px] text-slate-500 font-medium">Standard baseline: 15% of first year tuition deposit.</p>
                <Button variant="outline" className="w-full h-10 font-black uppercase text-[10px]">Manage Partner Yield Registry</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Compliance & GDPR
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black uppercase">Immutable Audit Trail</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Lock security logs from all edits</p>
                  </div>
                  <Switch checked={settings?.immutableLoggingEnabled} onCheckedChange={(val) => updateSetting('immutableLoggingEnabled', val)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase">Anonymization Window (Days)</Label>
                  <Input type="number" defaultValue={365} className="h-10 font-black text-sm" onBlur={(e) => updateSetting('anonymizationDays', parseInt(e.target.value))} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-primary" />
                  Registry Integration
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase">Conflict Resolution Mode</Label>
                  <Select value={settings?.conflictResolutionMode} onValueChange={(val) => updateSetting('conflictResolutionMode', val)}>
                    <SelectTrigger className="h-10 text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="crm-wins" className="text-[10px] font-black uppercase">CRM Wins (Keep local edits)</SelectItem>
                      <SelectItem value="registry-wins" className="text-[10px] font-black uppercase">Registry Wins (Overwrite local)</SelectItem>
                      <SelectItem value="hold" className="text-[10px] font-black uppercase">Hold & Flag (Admin Triage)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="migration" className="mt-0">
          <DataMigrationHub />
        </TabsContent>
      </Tabs>

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={() => {}} />
    </div>
  );
}
