"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  Building2, Shield, Plus, Minus, Trash2, History, ShieldAlert,
  UserCog, UserPlus, Megaphone, Bell, AlertTriangle, Layers,
  MapPin, Globe, Database, Users, CheckCircle2, Loader2, Zap,
  RefreshCw, Activity, ChevronRight, MoreVertical, Target,
  ArrowRight, ShieldCheck, CreditCard, MessageSquare, Lock,
  Globe2, Workflow, Scale, GraduationCap, Handshake, Key, X,
  Search, Filter, Settings2, Clock, BookOpen, FileText, Percent,
  Server, Mail, Fingerprint, LayoutDashboard, Paintbrush,
  Settings as SettingsIcon, Database as DatabaseIcon,
  ShieldCheck as ShieldCheckIcon, Bell as BellIcon, ArrowUpDown
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { collection, doc, onSnapshot, deleteDoc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useNotices } from "@/hooks/useNotices";
import { useSettings } from "@/hooks/useSettings";
import { cn, formatDateSafe } from "@/lib/utils";
import { EditStaffDialog } from "@/components/settings/EditStaffDialog";
import { AddStaffDialog } from "@/components/settings/AddStaffDialog";
import { DataMigrationHub } from "@/components/settings/DataMigrationHub";
import { CompareModal } from "@/components/CompareModal";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

export default function SettingsPage() {
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const { settings, updateSettings, pipelineStages } = useSettings();
  
  const [users, setUsers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Interactive States
  const [globalSearch, setGlobalSearch] = useState("");
  const [activeTab, setActiveTab] = useState("getting-started");

  // Registry table states
  const [registryFilter, setRegistryFilter] = useState<"all" | "admin" | "staff" | "partner" | "student">("all");
  const [registrySearch, setRegistrySearch] = useState("");
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({key: 'name', direction: 'asc'});
  
  // Branding States
  const [brandConfig, setBrandConfig] = useState({
    agencyName: settings?.agencyName || "Basechan International",
    contactEmail: settings?.contactEmail || "admissions@basechan.com",
    brandColor: settings?.brandColor || "#2563EB",
  });

  // Notifications States
  const [notificationConfig, setNotificationConfig] = useState({
    smtpHost: settings?.smtpHost || "smtp.agency.com",
    emailSignature: settings?.emailSignature || "",
    autoTranslate: settings?.autoTranslate || false,
  });

  const [newStageInput, setNewStageInput] = useState("");
  
  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  // Organisation Management
  const [newOrgName, setNewOrgName] = useState("");
  const [showAddOrg, setShowAddOrg] = useState(false);

  // Compare States
  const [selectedForCompare, setSelectedForCompare] = useState<any[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const organisations = useMemo(() => {
    const orgMap = new Map<string, any[]>();
    users.forEach(u => {
      if (u.organisationName) {
        const existing = orgMap.get(u.organisationName) || [];
        existing.push(u);
        orgMap.set(u.organisationName, existing);
      }
    });
    return Array.from(orgMap.entries()).map(([name, members]) => ({ name, members }));
  }, [users]);

  const handleCreateOrg = async () => {
    if (!newOrgName.trim()) return;
    setNewOrgName("");
    setShowAddOrg(false);
    toast({ title: "Organisation Registered", description: `${newOrgName} has been added to the registry.` });
  };

  const handleAssignOrg = async (userId: string, orgName: string) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { organisationName: orgName, updatedAt: Timestamp.now() });
      toast({ title: 'Organisation Updated', description: `User assigned to ${orgName}.` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Assignment Failed', description: 'Unable to assign organisation.' });
    }
  };

  const toggleCompare = (user: any) => {
    setSelectedForCompare(prev => {
      const exists = prev.find(p => p.id === user.id);
      if (exists) return prev.filter(p => p.id !== user.id);
      if (prev.length >= 4) {
        toast({ variant: 'destructive', title: 'Comparison Limit', description: 'Maximum 4 profiles can be compared.' });
        return prev;
      }
      return [...prev, user];
    });
  };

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

  const handleSaveBranding = async () => {
    await updateSettings(brandConfig);
    toast({ title: "Branding Saved", description: "Corporate identity has been updated." });
  };

  const handleSaveNotifications = async () => {
    await updateSettings(notificationConfig);
    toast({ title: "Notifications Saved", description: "Communication pipe configuration updated." });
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

  const handleSort = (key: string) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  // Personnel Table Filtering & Sorting
  const filteredSortedUsers = useMemo(() => {
    let filtered = users.filter(u => {
      if (registryFilter === 'admin') return ['superadmin', 'admin'].includes(u.role);
      if (registryFilter === 'staff') return ['counselor', 'operations', 'finance', 'staff'].includes(u.role);
      if (registryFilter === 'partner') return ['agent', 'sub-agent'].includes(u.role);
      if (registryFilter === 'student') return u.role === 'student';
      return true;
    });

    if (registrySearch) {
      const q = registrySearch.toLowerCase();
      filtered = filtered.filter(u => 
        (u.fullName || u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.username || "").toLowerCase().includes(q)
      );
    }

    filtered.sort((a, b) => {
      let aVal = a[sortConfig.key] || "";
      let bVal = b[sortConfig.key] || "";
      
      if (sortConfig.key === 'name') {
        aVal = a.fullName || a.name || "";
        bVal = b.fullName || b.name || "";
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [users, registryFilter, registrySearch, sortConfig]);

  if (!isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Authorization Required</div>;

  // Global search filtering mechanism
  const isMatch = (keyword: string) => keyword.toLowerCase().includes(globalSearch.toLowerCase());
  
  const showGettingStarted = globalSearch === "" || isMatch("getting started") || isMatch("quick start");
  const showBranding = globalSearch === "" || isMatch("branding") || isMatch("color") || isMatch("agency");
  const showLoginSecurity = globalSearch === "" || isMatch("security") || isMatch("login") || isMatch("personnel") || isMatch("identity") || isMatch("audit") || isMatch("ip");
  const showNotifications = globalSearch === "" || isMatch("notification") || isMatch("email") || isMatch("smtp") || isMatch("sms") || isMatch("whatsapp");
  const showCrmSettings = globalSearch === "" || isMatch("crm") || isMatch("stage") || isMatch("funnel") || isMatch("routing") || isMatch("commission");
  const showMigration = globalSearch === "" || isMatch("migration") || isMatch("database") || isMatch("import");

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Agency Command Portal</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Global Student Recruitment & ERP Command Node</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="SEARCH CONFIGURATIONS..." 
              value={globalSearch}
              onChange={e => setGlobalSearch(e.target.value)}
              className="pl-9 h-9 w-64 text-[10px] font-black uppercase bg-white border-dashed focus-visible:border-solid" 
            />
          </div>
          <Badge variant="outline" className="h-9 px-4 bg-primary text-primary-foreground border-none font-black uppercase text-[10px] tracking-widest gap-2 shrink-0">
            <ShieldCheck className="w-4 h-4" />
            Authorized Administrator
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-transparent border-b rounded-none w-full h-14 p-0 gap-8 overflow-x-auto scrollbar-hide flex justify-start mb-8">
          <TabsTrigger value="getting-started" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap gap-2">
            <LayoutDashboard className="w-4 h-4" /> Getting Started
          </TabsTrigger>
          <TabsTrigger value="branding" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap gap-2">
            <Paintbrush className="w-4 h-4" /> Branding
          </TabsTrigger>
          <TabsTrigger value="login-security" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap gap-2">
            <ShieldCheckIcon className="w-4 h-4" /> Login & Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap gap-2">
            <BellIcon className="w-4 h-4" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="crm-settings" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap gap-2">
            <SettingsIcon className="w-4 h-4" /> Settings
          </TabsTrigger>
          <TabsTrigger value="migration" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap gap-2">
            <DatabaseIcon className="w-4 h-4" /> Migration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="getting-started" className={cn("space-y-8 animate-in fade-in duration-500", !showGettingStarted && "hidden")}>
          {/* Hero Section */}
          <div className="flex flex-col lg:flex-row gap-8 bg-slate-50 p-8 rounded-3xl border border-slate-200/60 shadow-sm relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex-1 flex flex-col justify-center space-y-6 relative z-10">
              <div className="w-16 h-16 bg-[#0d1e30] rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-[#0d1e30]/20">
                BC
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900">
                  Welcome to Basechan CRM
                </h1>
                <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-primary">
                  Global Student Recruitment & App Command Node
                </p>
              </div>
              <p className="text-sm font-medium text-slate-500 max-w-xl leading-relaxed">
                Initialize your agency operations, configure system protocols, and manage your global 
                recruitment lifecycle from this centralized command node.
              </p>
              <div className="flex gap-4 pt-2">
                <Button onClick={() => setActiveTab('login-security')} className="h-12 px-8 font-black uppercase text-xs tracking-widest rounded-xl shadow-xl shadow-primary/20 hover:-translate-y-0.5 transition-all">
                  Configure Personnel
                </Button>
                <Button variant="outline" onClick={() => setActiveTab('branding')} className="h-12 px-8 font-black uppercase text-xs tracking-widest rounded-xl border-2 border-slate-200 hover:border-slate-300 bg-white">
                  Brand Identity
                </Button>
              </div>
            </div>
            <div className="lg:w-[400px] shrink-0 bg-white rounded-2xl p-6 border shadow-sm relative z-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Initialization Sequence
              </h3>
              <div className="space-y-4">
                {[
                  'Initialize your corporate identity in branding.',
                  'Provision staff accounts in personnel management.',
                  'Synchronize global school registries via global sync.',
                  'Establish recruitment inflow via the public lead form.'
                ].map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="text-xs font-bold text-slate-600 leading-snug">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dark Banner */}
          <div className="bg-[#0d1e30] rounded-2xl p-4 flex items-center justify-center gap-3 shadow-lg overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] animate-[shimmer_3s_infinite]" />
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="text-xs md:text-sm font-black uppercase tracking-widest text-white text-center">
              ZERO-FRICTION STUDENT LIFECYCLE MANAGEMENT: LEAD → ENROLLMENT → RETENTION
            </p>
          </div>

          {/* Feature Catalog */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                Functional Feature Catalog
              </h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">
                Explore the core modules of your operations
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { icon: Target, title: 'Lead Management', desc: 'High-velocity engine for acquiring and managing student leads.', color: 'text-amber-500', bg: 'bg-amber-50' },
                { icon: Layers, title: 'Admissions Pipeline', desc: 'Visual funnel tracking for clinical state transitions and conversions.', color: 'text-blue-500', bg: 'bg-blue-50' },
                { icon: Users, title: 'Student Hub', desc: 'Unified student registry with 360-degree student profile command.', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                { icon: CreditCard, title: 'Financial Hub', desc: 'Accounts receivable, fee monitoring, and receipt issuance.', color: 'text-purple-500', bg: 'bg-purple-50' },
                { icon: Shield, title: 'Visa Command', desc: 'Clinical tracking for CAS, BRP, and biometric audit trails.', color: 'text-red-500', bg: 'bg-red-50' },
                { icon: Zap, title: 'Intelligence', desc: 'Deterministic rule telemetry and BFSI student velocity reports.', color: 'text-yellow-500', bg: 'bg-yellow-50' },
                { icon: SettingsIcon, title: 'Task Center', desc: 'Personnel directive management and operational polling ops.', color: 'text-slate-500', bg: 'bg-slate-100' },
                { icon: Search, title: 'Discovery Node', desc: 'Real-time web affinity scans for global school identification.', color: 'text-cyan-500', bg: 'bg-cyan-50' },
                { icon: MessageSquare, title: 'Communication Hub', desc: 'Multi-channel inbox for student and staff collaboration.', color: 'text-pink-500', bg: 'bg-pink-50' },
              ].map((feat, idx) => (
                <div key={idx} className="bg-white border rounded-2xl p-5 hover:shadow-lg transition-all group hover:-translate-y-1">
                  <div className={`w-10 h-10 rounded-xl ${feat.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feat.icon className={`w-5 h-5 ${feat.color}`} />
                  </div>
                  <h3 className="text-sm font-black uppercase text-slate-900 mb-2 tracking-tight">{feat.title}</h3>
                  <p className="text-xs font-medium text-slate-500 leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Intelligence Protocols */}
          <div className="bg-[#0d1e30] rounded-3xl p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="absolute right-0 top-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="relative z-10 space-y-4 max-w-2xl">
              <Badge variant="outline" className="border-blue-400/30 text-blue-400 bg-blue-400/10 font-black uppercase text-[9px] tracking-widest px-3 h-6">
                INTELLIGENT SYSTEMS
              </Badge>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter text-white">
                INTELLIGENCE PROTOCOLS
              </h2>
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <Zap className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300 font-medium">Auto-classify leads based on source, demographics, and real-time interaction telemetry.</p>
                </div>
                <div className="flex items-start gap-3">
                  <Activity className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300 font-medium">Predictive conversion models analyze pipeline velocity to highlight high-value applicants.</p>
                </div>
              </div>
            </div>
            <div className="relative z-10 w-24 h-24 border-4 border-white/10 rounded-full flex items-center justify-center shrink-0">
              <Plus className="w-10 h-10 text-white/50" />
            </div>
          </div>

          {/* Bottom Status Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 border rounded-2xl">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              TRANSMISSION ROADMAP • UPCOMING NODES
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {['Browser Alerts', 'Email Signature', 'Session History', 'Native Module Hub'].map((node, idx) => (
                <Badge key={idx} variant="outline" className="bg-white text-[9px] font-black uppercase text-slate-600 border-slate-200">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                  {node}
                </Badge>
              ))}
            </div>
          </div>
          </div>
        </TabsContent>

        <TabsContent value="branding" className={cn("space-y-6", !showBranding && "hidden")}>
          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <Paintbrush className="w-4 h-4 text-primary" />
                Corporate Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase">Agency Name</Label>
                  <Input 
                    value={brandConfig.agencyName} 
                    onChange={e => setBrandConfig(prev => ({...prev, agencyName: e.target.value}))}
                    className="h-10 text-xs font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase">Primary Contact Email</Label>
                  <Input 
                    value={brandConfig.contactEmail}
                    onChange={e => setBrandConfig(prev => ({...prev, contactEmail: e.target.value}))}
                    className="h-10 text-xs font-bold" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase">Brand Primary Color (HEX)</Label>
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-full border shadow-inner" style={{ backgroundColor: brandConfig.brandColor }}></div>
                  <Input 
                    value={brandConfig.brandColor}
                    onChange={e => setBrandConfig(prev => ({...prev, brandColor: e.target.value}))}
                    className="h-10 text-xs font-mono w-40" 
                  />
                </div>
              </div>
              <div className="pt-4 border-t">
                <Button onClick={handleSaveBranding} className="h-10 font-black uppercase text-[10px] tracking-widest gap-2">
                  <Settings2 className="w-4 h-4" /> Save Branding Config
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="login-security" className={cn("space-y-6 animate-in fade-in duration-500", !showLoginSecurity && "hidden")}>
          <div className="flex flex-col gap-8">
            {/* --- SUB-AGENT ORGANISATIONS SECTION --- */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-2 text-slate-800">
                    <Building2 className="w-5 h-5 text-slate-800" />
                    SUB-AGENT ORGANISATIONS
                  </h2>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">
                    Group and manage partner operations
                  </p>
                </div>
                <Button onClick={() => setShowAddOrg(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 h-11 px-6 rounded-xl">
                  <Plus className="w-4 h-4" /> Add Organisation
                </Button>
              </div>

              {showAddOrg && (
                <Card className="border border-primary/20 shadow-md ring-1 ring-primary/10 bg-primary/5 mb-6">
                  <CardContent className="p-6 flex flex-col sm:flex-row items-end gap-4">
                    <div className="space-y-2 flex-1 w-full">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-600">Organisation Name</Label>
                      <Input 
                        placeholder="e.g. EduCorp International" 
                        value={newOrgName}
                        onChange={(e) => setNewOrgName(e.target.value)}
                        className="h-11 bg-white border-slate-200"
                      />
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <Button variant="outline" onClick={() => setShowAddOrg(false)} className="h-11 px-6 font-black uppercase text-[10px] tracking-widest">Cancel</Button>
                      <Button onClick={handleCreateOrg} className="h-11 px-8 font-black uppercase text-[10px] tracking-widest bg-[#0d1e30] hover:bg-[#0d1e30]/90 text-white">Register</Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {organisations.length === 0 ? (
                  <div className="col-span-full py-8 text-center text-[10px] font-black uppercase tracking-widest text-slate-400 border-2 border-dashed rounded-xl">
                    NO ORGANISATIONS CONFIGURED
                  </div>
                ) : organisations.map((org, idx) => (
                  <Card key={idx} className="border-none shadow-sm ring-1 ring-slate-100 bg-white">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-sm font-black uppercase text-slate-900 tracking-tight">{org.name}</CardTitle>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{org.members.length} Agents</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                      <div className="space-y-1.5 mt-2 border-t pt-3">
                        {org.members.slice(0, 3).map((m: any, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-xs font-bold text-slate-600">
                            <div className="w-1 h-1 rounded-full bg-slate-300" />
                            <span className="truncate">{m.fullName || m.name}</span>
                          </div>
                        ))}
                        {org.members.length > 3 && (
                          <div className="text-[9px] font-black uppercase text-primary pt-1">
                            + {org.members.length - 3} MORE
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* --- PERSONNEL MANAGEMENT SECTION --- */}
            <div className="space-y-4 pt-8 border-t">
            {/* Personnel Management Header */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-2 text-slate-800">
                  <UserCog className="w-5 h-5 text-slate-800" />
                  PERSONNEL MANAGEMENT
                </h2>
                <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">
                  AUTHORIZED AGENCY PORTFOLIO OVERSIGHT
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="h-8 px-3 text-[9px] font-black uppercase tracking-widest border-slate-200 gap-1.5 bg-white shadow-sm">
                  <Activity className="w-3.5 h-3.5 text-slate-400" /> Auto-Assignment Protocol Active
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="h-9 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase text-[10px] tracking-widest gap-2 shadow-lg shadow-slate-900/20">
                      <Zap className="w-3.5 h-3.5" /> ACTIONS
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => setIsAddStaffOpen(true)} className="text-[10px] font-black uppercase cursor-pointer">
                      <UserPlus className="w-4 h-4 mr-2 text-slate-400" /> Add Staff Node
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsAddStaffOpen(true)} className="text-[10px] font-black uppercase cursor-pointer">
                      <Building2 className="w-4 h-4 mr-2 text-slate-400" /> Add Partner Org
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsAddStaffOpen(true)} className="text-[10px] font-black uppercase cursor-pointer">
                      <GraduationCap className="w-4 h-4 mr-2 text-slate-400" /> Add Student
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs shadow-md">
                  MA
                </div>
              </div>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-none shadow-sm ring-1 ring-slate-100">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">STAFF NODES</span>
                    <Users className="w-4 h-4 text-blue-500" />
                  </div>
                  <p className="text-3xl font-black mt-3 text-slate-800">{users.filter(u => ['counselor', 'operations', 'finance', 'staff'].includes(u.role)).length}</p>
                  <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mt-1">ACTIVE OPERATIONS</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm ring-1 ring-slate-100">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">PARTNERS</span>
                    <Building2 className="w-4 h-4 text-amber-500" />
                  </div>
                  <p className="text-3xl font-black mt-3 text-slate-800">{users.filter(u => ['agent', 'sub-agent'].includes(u.role)).length}</p>
                  <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mt-1">ACTIVE OPERATIONS</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm ring-1 ring-slate-100">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">ADMINS</span>
                    <ShieldCheck className="w-4 h-4 text-red-500" />
                  </div>
                  <p className="text-3xl font-black mt-3 text-slate-800">{users.filter(u => ['superadmin', 'admin'].includes(u.role)).length}</p>
                  <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mt-1">ACTIVE OPERATIONS</p>
                </CardContent>
              </Card>
            </div>

            {/* Search & Filter Bar */}
            <Card className="border-none shadow-sm ring-1 ring-slate-100">
              <CardContent className="p-3 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[250px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    placeholder="Search by name, email or organisation..." 
                    value={registrySearch}
                    onChange={e => setRegistrySearch(e.target.value)}
                    className="pl-9 h-10 text-[11px] font-black uppercase bg-slate-50 border-none w-full"
                  />
                </div>
                <Select value={registryFilter} onValueChange={(v: any) => setRegistryFilter(v)}>
                  <SelectTrigger className="h-10 w-[140px] text-[10px] font-black uppercase border-slate-200">
                    <SelectValue placeholder="ALL ROLES" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-[10px] font-black uppercase">All Roles</SelectItem>
                    <SelectItem value="admin" className="text-[10px] font-black uppercase">Admins</SelectItem>
                    <SelectItem value="staff" className="text-[10px] font-black uppercase">Staff</SelectItem>
                    <SelectItem value="partner" className="text-[10px] font-black uppercase">Partners</SelectItem>
                    <SelectItem value="student" className="text-[10px] font-black uppercase">Students</SelectItem>
                  </SelectContent>
                </Select>
                <Select defaultValue="all">
                  <SelectTrigger className="h-10 w-[140px] text-[10px] font-black uppercase border-slate-200">
                    <SelectValue placeholder="ALL ORGS" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-[10px] font-black uppercase">All Orgs</SelectItem>
                    <SelectItem value="basechan" className="text-[10px] font-black uppercase">Basechan</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="h-10 px-4 text-[10px] font-black uppercase border-slate-200 gap-2 text-slate-600" onClick={() => handleSort('name')}>
                  <ArrowUpDown className="w-3.5 h-3.5" /> NAME (A-Z)
                </Button>
                <Button variant="ghost" className="h-10 px-4 text-[10px] font-black uppercase text-slate-500" onClick={() => { setRegistrySearch(""); setRegistryFilter("all"); }}>
                  CLEAR
                </Button>
              </CardContent>
            </Card>

            {/* User Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-h-[60vh] overflow-y-auto scrollbar-styled p-1 pb-4">
              {filteredSortedUsers.length === 0 ? (
                <div className="col-span-full py-12 text-center text-[11px] font-black uppercase tracking-widest text-slate-400 border-2 border-dashed rounded-2xl">
                  NO PERSONNEL FOUND
                </div>
              ) : filteredSortedUsers.map(u => (
                <Card key={u.id} className="border-none shadow-sm ring-1 ring-slate-100 relative group hover:shadow-md hover:ring-primary/20 transition-all duration-300">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 font-black text-sm shadow-inner ring-1 ring-slate-200">
                          {(u.fullName || u.name || "U").slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-black uppercase text-slate-900 tracking-tight">{u.fullName || u.name}</h3>
                          <p className="text-[10px] font-bold text-slate-500 lowercase">{u.email}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-300 hover:text-slate-600">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => toggleCompare(u)} className="text-[10px] font-black uppercase cursor-pointer">
                            <Layers className="w-4 h-4 mr-2 text-slate-400" /> {selectedForCompare.find(p => p.id === u.id) ? 'Remove Compare' : 'Add to Compare'}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => { setSelectedStaff(u); setIsEditStaffOpen(true); }} className="text-[10px] font-black uppercase cursor-pointer">
                            <UserCog className="w-4 h-4 mr-2 text-slate-400" /> Edit Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleStatus(u)} className="text-[10px] font-black uppercase cursor-pointer">
                            <ShieldAlert className="w-4 h-4 mr-2 text-slate-400" /> Toggle Status
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive text-[10px] font-black uppercase cursor-pointer" onClick={() => handleDeleteUser(u)}>
                            <Trash2 className="w-4 h-4 mr-2" /> Delete Account
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex gap-2 mb-6">
                      <Badge variant="outline" className={cn(
                        "text-[8px] font-black uppercase px-2 h-5 border-none",
                        ['superadmin', 'admin'].includes(u.role) ? 'text-red-600 bg-red-50' : 
                        u.role === 'student' ? 'text-purple-600 bg-purple-50' : 'text-blue-600 bg-blue-50'
                      )}>
                        {u.role}
                      </Badge>
                      <Badge variant="outline" className="text-[8px] font-black uppercase px-2 h-5 border-none text-slate-500 bg-slate-100">
                        {u.status === 'Active' ? 'ACTIVE' : 'OFFLINE'}
                      </Badge>
                    </div>

                    <div className="mt-auto space-y-4">
                      <div className="space-y-2 p-3 rounded-xl bg-slate-50 ring-1 ring-slate-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Target className="w-3.5 h-3.5" />
                            <span className="text-[9px] font-black uppercase tracking-widest">PORTFOLIO LOAD</span>
                          </div>
                          <span className="text-[10px] font-black text-emerald-600">0 Leads</span>
                        </div>
                        <Progress value={0} className="h-1.5 bg-slate-200" />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            <span className="text-[9px] font-black uppercase tracking-widest">{u.branch || 'BASECHAN INTERNATIONAL'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Clock className="w-3 h-3" />
                            <span className="text-[8px] font-bold uppercase tracking-widest">Last Seen: {u.updatedAt ? formatDateSafe(u.updatedAt, 'MMM d, p') : 'N/A'}</span>
                          </div>
                        </div>
                        {u.status === 'Active' && (
                          <Badge className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-none text-[8px] font-black uppercase h-5 px-2 gap-1 shadow-none">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            ONLINE
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className={cn("space-y-8", !showNotifications && "hidden")}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
                  <Input 
                    value={notificationConfig.smtpHost}
                    onChange={e => setNotificationConfig(p => ({...p, smtpHost: e.target.value}))}
                    placeholder="smtp.agency.com" 
                    className="h-10 text-xs" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase">Global Email Signature</Label>
                  <Textarea 
                    value={notificationConfig.emailSignature}
                    onChange={e => setNotificationConfig(p => ({...p, emailSignature: e.target.value}))}
                    placeholder="Authorized Counselor signature record..." 
                    className="min-h-[100px] text-xs" 
                  />
                </div>
                <div className="pt-4 border-t">
                  <Button onClick={handleSaveNotifications} className="h-10 font-black uppercase text-[10px] tracking-widest gap-2 w-full">
                    <Settings2 className="w-4 h-4" /> Save Communication Config
                  </Button>
                </div>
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
                  <Switch 
                    checked={notificationConfig.autoTranslate}
                    onCheckedChange={v => {
                      setNotificationConfig(p => ({...p, autoTranslate: v}));
                      handleSaveNotifications();
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="crm-settings" className={cn("space-y-8", !showCrmSettings && "hidden")}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
                      <Button onClick={() => {
                        const next = pipelineStages.filter((_, idx) => idx !== i);
                        updateSettings({ pipelineStages: next });
                        toast({ title: "Stage Removed", description: `Funnel protocol removed ${stage}.` });
                      }} variant="ghost" size="icon" className="h-7 w-7 text-slate-300 hover:text-destructive"><Minus className="w-3.5 h-3.5" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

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
          </div>
        </TabsContent>

        <TabsContent value="migration" className={cn("space-y-6", !showMigration && "hidden")}>
          <DataMigrationHub />
        </TabsContent>
      </Tabs>

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={() => {}} />

      {/* Compare Floating Bar */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0d1e30] border border-slate-700 shadow-2xl rounded-2xl p-4 flex items-center gap-6 z-50 animate-in slide-in-from-bottom-10">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {selectedForCompare.map((u, idx) => (
                <div key={idx} className="w-8 h-8 rounded-full border-2 border-[#0d1e30] bg-primary flex items-center justify-center text-[10px] font-black text-white uppercase">
                  {(u.fullName || u.name || "U").slice(0, 2)}
                </div>
              ))}
            </div>
            <div>
              <p className="text-white text-xs font-black uppercase tracking-widest">{selectedForCompare.length} Selected</p>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">For Comparison</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setIsCompareModalOpen(true)} className="h-9 px-6 font-black uppercase text-[10px] tracking-widest bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl">
              Compare Now
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setSelectedForCompare([])} className="text-slate-400 hover:text-white hover:bg-white/10 rounded-xl">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      <CompareModal 
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        items={selectedForCompare}
        type="personnel"
      />
    </div>
  );
}
