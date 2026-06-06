"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  MoreVertical
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { collection, query, orderBy, limit, doc, onSnapshot, deleteDoc, setDoc } from "firebase/firestore";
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
  const { addNotice, notices, deleteNotice } = useNotices();
  const { pipelineStages, updateSettings, loading: settingsLoading } = useSettings();
  
  const [users, setUsers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [syncLogs, setSyncLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isProvisioning, setIsProvisioning] = useState(false);
  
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

    const colRefSync = collection(db, "sync_logs");
    const qSync = query(colRefSync, orderBy("timestamp", "desc"), limit(20));
    const unsubSync = onSnapshot(qSync, (snap) => {
      setSyncLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubStaff();
      unsubBranches();
      unsubSync();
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

  const staffMembers = users.filter(u => ['superadmin', 'admin', 'counselor', 'operations', 'finance', 'staff'].includes(u.role));
  const partnerMembers = users.filter(u => ['agent', 'sub-agent'].includes(u.role));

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
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-8 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="agency" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest">Agency Hub</TabsTrigger>
          <TabsTrigger value="personnel" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest">Personnel</TabsTrigger>
          <TabsTrigger value="communications" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest">Broadcasts</TabsTrigger>
          <TabsTrigger value="protocols" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest">Protocols</TabsTrigger>
          <TabsTrigger value="migration" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest">Migration</TabsTrigger>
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
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400">Headquarters Address</Label>
                    <Input defaultValue="Lagos, Nigeria" className="h-11 font-black bg-muted/20 border-none" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button className="font-black uppercase text-[10px] tracking-widest h-10 px-8">Save Profile</Button>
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
                    <Input placeholder="Branch Name (e.g. Lagos Hub)" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} className="h-10 text-xs font-bold" />
                    <Input placeholder="Location" value={newBranchLoc} onChange={(e) => setNewBranchLoc(e.target.value)} className="h-10 text-xs font-bold" />
                    <Button onClick={handleAddBranch} className="w-full h-10 font-black uppercase text-[10px] tracking-widest">
                      Register Hub
                    </Button>
                  </div>
                  
                  <div className="divide-y pt-4">
                    {branches.map(b => (
                      <div key={b.id} className="py-3 flex items-center justify-between group">
                        <div>
                          <p className="text-xs font-black uppercase text-slate-900">{b.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase">{b.location}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteBranch(b.id)} className="opacity-0 group-hover:opacity-100 text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {branches.length === 0 && <p className="py-8 text-center text-[10px] font-black uppercase text-slate-300">No regional hubs identified.</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="personnel" className="space-y-8 mt-0">
          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Staff Registry
                </CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase mt-1">Authorized Agency Personnel</CardDescription>
              </div>
              <Button size="sm" onClick={() => setIsAddStaffOpen(true)} className="gap-2 font-black uppercase text-[10px] h-9 px-4">
                <UserPlus className="w-3.5 h-3.5" /> Register Staff
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/10">
                    <TableHead className="text-[9px] font-black uppercase tracking-widest">Personnel</TableHead>
                    <TableHead className="text-[9px] font-black uppercase tracking-widest text-center">Role</TableHead>
                    <TableHead className="text-[9px] font-black uppercase tracking-widest">Contact</TableHead>
                    <TableHead className="text-[9px] font-black uppercase tracking-widest text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staffMembers.map(member => (
                    <TableRow key={member.id} className="hover:bg-muted/20">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-black text-[10px]">
                            {member.fullName?.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-black uppercase text-slate-900">{member.fullName}</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase">@{member.username}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="text-[8px] font-black uppercase bg-slate-100 text-slate-600 border-none px-2 py-0.5">
                          {member.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="text-[10px] font-bold text-slate-600">{member.email}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl">
                            <DropdownMenuItem onClick={() => { setSelectedStaff(member); setIsEditStaffOpen(true); }} className="text-[10px] font-black uppercase cursor-pointer">
                              <UserCog className="w-3.5 h-3.5 mr-2" /> Edit Dossier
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

          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-blue-600">
                  <Globe className="w-4 h-4" />
                  Partners & Sub-Agents
                </CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase mt-1">External Recruitment Nodes</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableBody>
                  {partnerMembers.map(p => (
                    <TableRow key={p.id} className="hover:bg-muted/20 border-b last:border-0">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-4 px-4">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-black text-xs">{(p.organisationName || p.fullName).slice(0, 2).toUpperCase()}</div>
                          <div>
                            <p className="text-sm font-black uppercase text-slate-900">{p.organisationName || p.fullName}</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{p.role} • Contact: {p.fullName}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right px-6">
                        <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-200 text-slate-400">
                          Yield Tier: Standard
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {partnerMembers.length === 0 && (
                    <TableRow><TableCell className="py-12 text-center text-[10px] font-black uppercase text-slate-300">No partner accounts identified.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communications" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 border-none shadow-sm bg-card h-fit">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-primary" />
                  Broadcast Node
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Notice Title</Label>
                  <Input placeholder="e.g., Scheduled Maintenance" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} className="h-11 font-bold text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Transmission Payload</Label>
                  <Textarea placeholder="Enter instructions or announcements..." value={noticeContent} onChange={(e) => setNoticeContent(e.target.value)} className="min-h-[120px] text-xs font-medium" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Severity Tier</Label>
                    <Select value={noticeType} onValueChange={(val: any) => setNoticeType(val)}>
                      <SelectTrigger className="h-10 text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="info" className="text-[10px] font-black uppercase">Information</SelectItem>
                        <SelectItem value="warning" className="text-[10px] font-black uppercase text-amber-600">Warning</SelectItem>
                        <SelectItem value="critical" className="text-[10px] font-black uppercase text-red-600">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Target Segment</Label>
                    <Select value={noticeTarget} onValueChange={(val: any) => setNoticeTarget(val)}>
                      <SelectTrigger className="h-10 text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-[10px] font-black uppercase">All Users</SelectItem>
                        <SelectItem value="staff" className="text-[10px] font-black uppercase">Staff Only</SelectItem>
                        <SelectItem value="student" className="text-[10px] font-black uppercase">Students Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleCreateNotice} disabled={loading} className="w-full h-12 font-black uppercase text-[10px] tracking-widest gap-2 shadow-lg">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  Transmit Notice
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                  <Bell className="w-4 h-4 text-primary" />
                  Active Broadcasts
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y overflow-y-auto max-h-[500px]">
                  {notices.map(notice => (
                    <div key={notice.id} className="p-5 flex items-start gap-4 hover:bg-slate-50 transition-colors group">
                      <div className={cn(
                        "w-1.5 h-12 rounded-full shrink-0",
                        notice.type === 'critical' ? 'bg-red-500' : notice.type === 'warning' ? 'bg-amber-500' : 'bg-primary'
                      )} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm font-black uppercase text-slate-900 truncate pr-4">{notice.title}</h4>
                          <span className="text-[8px] font-black text-slate-400 uppercase whitespace-nowrap">{formatDateSafe(notice.createdAt, 'MMM d, HH:mm')}</span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 font-medium">{notice.content}</p>
                        <div className="mt-3 flex items-center gap-3">
                          <Badge variant="outline" className="text-[7px] font-black uppercase bg-slate-50 border-slate-200">Segment: {notice.target}</Badge>
                          <span className="text-[8px] font-black text-slate-300 uppercase">Author: {notice.author}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => deleteNotice(notice.id)} className="h-8 w-8 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {notices.length === 0 && <div className="py-20 text-center text-[10px] font-black uppercase text-slate-300">Terminal stream idle.</div>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="protocols" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  Admissions Pipeline Stages
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                  Configure clinical stages for the recruitment funnel. Stage transitions trigger automated activities and personnel directives.
                </p>
                
                <div className="flex items-center gap-2">
                  <Input 
                    placeholder="New Stage Name" 
                    value={newStageInput} 
                    onChange={(e) => setNewStageInput(e.target.value)} 
                    className="h-10 text-xs font-black uppercase"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddStage()}
                  />
                  <Button size="icon" onClick={handleAddStage} className="shrink-0 h-10 w-10">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2 pt-2">
                  {settingsLoading ? (
                    <div className="py-10 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div>
                  ) : pipelineStages.map((stage, idx) => (
                    <div key={stage} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl group transition-all hover:border-primary/20">
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] font-black text-slate-300">#{idx + 1}</span>
                        <span className="text-xs font-black uppercase text-slate-900 tracking-widest">{stage}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleRemoveStage(stage)}
                        className="size-8 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-8">
              <Card className="border-none shadow-sm bg-card h-fit">
                <CardHeader className="bg-muted/30 border-b">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    Registry Sync Node
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <p className="text-[9px] text-amber-700 font-bold uppercase leading-relaxed">
                      Manual trigger to initialize institutional data ingestion from global providers. Existing manual overrides will be preserved.
                    </p>
                  </div>
                  <Button className="w-full h-12 font-black uppercase text-[10px] tracking-widest" onClick={handleGlobalSync} disabled={isSyncing}>
                    {isSyncing ? "Node Transmitting..." : "Trigger Sequence"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-card overflow-hidden">
                <CardHeader className="bg-muted/30 border-b">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                    <Activity className="w-4 h-4 text-primary" />
                    Protocol Logs
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y max-h-[300px] overflow-y-auto">
                    {syncLogs.slice(0, 10).map(log => (
                      <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-2 h-8 rounded-full", log.status === 'success' ? 'bg-green-500' : 'bg-red-500')} />
                          <div>
                            <p className="text-xs font-black uppercase text-slate-900 truncate max-w-[200px]">{log.source}</p>
                            <p className="text-[9px] font-bold text-slate-500 uppercase">{log.message}</p>
                          </div>
                        </div>
                        <span className="text-[9px] font-black text-slate-400 uppercase">{formatDateSafe(log.timestamp, 'HH:mm')}</span>
                      </div>
                    ))}
                    {syncLogs.length === 0 && <div className="p-12 text-center text-slate-300 font-black uppercase text-[10px]">No logs identified.</div>}
                  </div>
                </CardContent>
              </Card>
            </div>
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
