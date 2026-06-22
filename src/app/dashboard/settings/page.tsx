"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  Filter,
  Settings2,
  Clock,
  BookOpen,
  FileText,
  Percent,
  Server,
  Mail,
  Fingerprint
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { collection, query, orderBy, limit, doc, onSnapshot, deleteDoc, setDoc, updateDoc, Timestamp } from "firebase/firestore";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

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
  
  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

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

  const updateSetting = async (key: string, value: any) => {
    await updateSettings({ [key]: value });
    toast({ title: "Protocol Optimized", description: `Setting "${key}" synchronized.` });
  };

  const handleToggleStatus = async (user: any) => {
    const userId = user?.id || user?.uid;
    if (!userId) return;

    const nextStatus = user.status === 'Disabled' ? 'Active' : 'Disabled';
    try {
      setLoading(true);
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        status: nextStatus,
        updatedAt: Timestamp.now(),
      });
      toast({ title: 'Account Status Updated', description: `${user.fullName || user.name} is now ${nextStatus}.` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Status Update Failed', description: 'Unable to update account status right now.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (user: any) => {
    const userId = user?.id || user?.uid;
    if (!userId) return;
    const confirmed = window.confirm(`Delete ${user.fullName || user.name || user.email}? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      setLoading(true);
      const userRef = doc(db, 'users', userId);
      await deleteDoc(userRef);
      toast({ title: 'Account Removed', description: `${user.fullName || user.name} has been deleted from the registry.` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Delete Failed', description: 'Unable to delete this account at this time.' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddStage = async () => {
    if (!newStageInput.trim()) return;
    const updatedStages = [...pipelineStages, newStageInput.trim()];
    await updateSettings({ pipelineStages: updatedStages });
    setNewStageInput("");
    toast({ title: "Protocol Updated", description: "Added new recruitment stage." });
  };

  const matchesSearch = (u: any) => {
    const q = registrySearch.toLowerCase();
    return (u.fullName || u.name || "").toLowerCase().includes(q) ||
           (u.email || "").toLowerCase().includes(q) ||
           (u.username || "").toLowerCase().includes(q);
  };

  // Tier filtering logic
  const filteredUsers = users.filter(u => {
    if (registryFilter === 'admin') return ['superadmin', 'admin'].includes(u.role);
    if (registryFilter === 'staff') return ['counselor', 'operations', 'finance', 'staff'].includes(u.role);
    if (registryFilter === 'partner') return ['agent', 'sub-agent'].includes(u.role);
    if (registryFilter === 'student') return u.role === 'student';
    return true;
  }).filter(matchesSearch);

  if (!isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Authorization Required</div>;

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Agency Command Portal</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Multi-Tiered CRM Governance & Protocols</p>
        </div>
        <Badge variant="outline" className="h-9 px-4 bg-primary text-primary-foreground border-none font-black uppercase text-[10px] tracking-widest gap-2">
          <ShieldCheck className="w-4 h-4" />
          Authorized Administrator
        </Badge>
      </div>

      {/* TIER 1: FOUNDATIONAL CORE */}
      <div className="space-y-8">
        <h2 className="text-xl font-black uppercase text-foreground/80 mt-10 border-b pb-2">Core System Controls</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Identity & Access 
                  </CardTitle>
                </div>
                <div className="flex gap-2">
                  <Select value={registryFilter} onValueChange={(v: any) => setRegistryFilter(v)}>
                    <SelectTrigger className="h-9 w-40 text-[9px] font-black uppercase border-none bg-background shadow-sm">
                      <SelectValue placeholder="All Personnel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="text-[9px] font-black uppercase">All Personnel</SelectItem>
                      <SelectItem value="admin" className="text-[9px] font-black uppercase">Admins</SelectItem>
                      <SelectItem value="staff" className="text-[9px] font-black uppercase">Staff</SelectItem>
                      <SelectItem value="partner" className="text-[9px] font-black uppercase">Partners</SelectItem>
                      <SelectItem value="student" className="text-[9px] font-black uppercase">Students</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={() => setIsAddStaffOpen(true)} className="h-9 gap-2 font-black uppercase text-[9px] tracking-widest">
                    <UserPlus className="w-3.5 h-3.5" /> Register
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/10">
                      <TableHead className="text-[9px] font-black uppercase">Identity</TableHead>
                      <TableHead className="text-[9px] font-black uppercase">Role</TableHead>
                      <TableHead className="text-[9px] font-black uppercase text-center">Status</TableHead>
                      <TableHead className="text-right text-[9px] font-black uppercase">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.slice(0, 10).map(u => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-xs font-black uppercase">{u.fullName || u.name}</span>
                            <span className="text-[9px] text-muted-foreground font-mono">{u.email}</span>
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase h-5 bg-slate-50">{u.role}</Badge></TableCell>
                        <TableCell className="text-center">
                          <div className={cn("size-2 rounded-full mx-auto", u.status === 'Active' ? 'bg-green-500' : 'bg-red-500')} />
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="w-4 h-4 text-slate-400" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel className="uppercase text-[9px] font-black text-slate-500">Account actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => { setSelectedStaff(u); setIsEditStaffOpen(true); }}>
                                <UserCog className="w-4 h-4 mr-2" /> Rename / edit profile
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleToggleStatus(u)}>
                                <ShieldAlert className="w-4 h-4 mr-2" /> {u.status === 'Disabled' ? 'Enable account' : 'Disable account'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteUser(u)}>
                                <Trash2 className="w-4 h-4 mr-2" /> Delete account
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

            <div className="space-y-8">
              <Card className="border-none shadow-sm bg-card overflow-hidden">
                <CardHeader className="bg-muted/30 border-b">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <Layers className="w-4 h-4 text-primary" />
                    Funnel Architecture
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex gap-2">
                    <Input 
                      placeholder="New Stage..." 
                      className="h-10 text-[10px] font-black uppercase" 
                      value={newStageInput}
                      onChange={(e) => setNewStageInput(e.target.value)}
                    />
                    <Button size="icon" onClick={handleAddStage} className="h-10 w-10 shrink-0"><Plus className="w-4 h-4" /></Button>
                  </div>
                  <div className="space-y-2">
                    {pipelineStages.map((stage, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 border rounded-xl">
                        <span className="text-[10px] font-black uppercase text-slate-700">{i + 1}. {stage}</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-300 hover:text-destructive"><Minus className="w-3.5 h-3.5" /></Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-card overflow-hidden">
                <CardHeader className="bg-muted/30 border-b">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    Communication Pipe
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase">SMTP Host Authority</Label>
                    <Input placeholder="smtp.agency.com" className="h-10 text-xs" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase">Global Email Signature</Label>
                    <Textarea placeholder="Authorized Counselor signature record..." className="min-h-[100px] text-xs" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
      </div>

      {/* TIER 2: STUDENT CRM DOMAIN */}
      <div className="space-y-8">
        <h2 className="text-xl font-black uppercase text-foreground/80 mt-10 border-b pb-2">Student Information Systems</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  Academic Intake & Term Registry
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-4">
                  {['Autumn 2026', 'Spring 2027'].map((term) => (
                    <div key={term} className="p-4 border rounded-2xl bg-slate-50/50 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-black uppercase">{term}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Deadline: Oct 15 • Cap: 500</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="h-8 text-[9px] font-black uppercase">Config</Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300"><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full border-dashed h-12 gap-2 text-[10px] font-black uppercase">
                    <Plus className="w-4 h-4" /> Initialize New Cycle
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Document Checklist Rules
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex gap-4">
                  <Zap className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-blue-900">Automation Trigger</p>
                    <p className="text-[11px] text-blue-700 font-medium">If Level = "Postgraduate" Then Require "Statement of Purpose" + "References"</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-xl">
                  <div className="space-y-0.5">
                    <p className="text-xs font-black uppercase">Enforce Hard Stop</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Block stage progress if documents missing</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  Standardized Test Mapping
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase">US GPA 4.0 → UK Equiv.</Label>
                    <Input defaultValue="First Class Honors" className="h-10 text-xs font-bold" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase">Min IELTS Overall</Label>
                    <Input defaultValue="6.5 (5.5)" className="h-10 text-xs font-bold" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Handshake className="w-4 h-4 text-primary" />
                  Partner Portal Rules
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase">Default Commission Rate (percentage)</Label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input type="number" defaultValue={15} className="h-11 pl-10 font-black" />
                  </div>
                </div>
                <Button variant="outline" className="w-full h-11 text-[10px] font-black uppercase">Configure Tiered Commission </Button>
              </CardContent>
            </Card>
          </div>
          </div>
      </div>

      {/* TIER 3: ADVANCED ENTERPRISE ENGINE */}
      <div className="space-y-8">
        <h2 className="text-xl font-black uppercase text-foreground/80 mt-10 border-b pb-2">Enterprise Automation & Security</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-primary" />
                  Intelligent Lead Routing
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-xl">
                  <div className="space-y-0.5">
                    <p className="text-xs font-black uppercase">Round-Robin Assignment</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Distribute leads evenly among active staff</p>
                  </div>
                  <Switch />
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase">Territory Auto-Route </Label>
                  <Select defaultValue="manual">
                    <SelectTrigger className="h-11 text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual" className="text-[10px] font-black uppercase">Manual Triage</SelectItem>
                      <SelectItem value="geo" className="text-[10px] font-black uppercase">Country Specialization</SelectItem>
                      <SelectItem value="risk" className="text-[10px] font-black uppercase">Visa Risk Mapping</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-primary" />
                  Registry Sync Resolution
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <RadioGroup defaultValue="crm">
                  <div className="flex items-center space-x-3 p-3 border rounded-xl hover:bg-slate-50 transition-colors">
                    <RadioGroupItem value="crm" id="res1" />
                    <Label htmlFor="res1" className="flex-1 cursor-pointer">
                      <p className="text-xs font-black uppercase">CRM Override (Local Wins)</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Maintain manual edits over external data</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-xl hover:bg-slate-50 transition-colors">
                    <RadioGroupItem value="registry" id="res2" />
                    <Label htmlFor="res2" className="flex-1 cursor-pointer">
                      <p className="text-xs font-black uppercase">Registry Dominant (Database Wins)</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Force synchronization with gov registries</p>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-primary" />
                  Omnichannel Broadcast Chains
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Delivery Priority Hierarchy</p>
                <div className="space-y-2">
                  {['Step 1: WhatsApp (Real-time)', 'Step 2: SMS (Undelivered 2hrs)', 'Step 3: Email (Fallback)'].map((step, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 bg-slate-50 border rounded-lg">
                      <Badge className="h-5 w-5 rounded-full p-0 flex items-center justify-center font-black">{i + 1}</Badge>
                      <span className="text-[10px] font-bold uppercase">{step}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Label className="text-[10px] font-black uppercase">Auto-Translate Transmissions</Label>
                  <Switch />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-primary" />
                  Sovereignty & Security
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-black uppercase">Immutable Audit Trail</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Lock security logs from all edits</p>
                  </div>
                  <Switch />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase">GDPR Anonymization Window (Days)</Label>
                  <Input type="number" defaultValue={365} className="h-10 font-black text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase">Authorized IP Whitelist</Label>
                  <Input placeholder="Enter CIDR range..." className="h-10 font-mono text-[10px]" />
                </div>
              </CardContent>
            </Card>
          </div>
          </div>
      </div>

      <div className="space-y-8">
        <h2 className="text-xl font-black uppercase text-foreground/80 mt-10 border-b pb-2">Data Management & Migration</h2>
        <DataMigrationHub />
      </div>

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={() => {}} />
    </div>
  );
}
