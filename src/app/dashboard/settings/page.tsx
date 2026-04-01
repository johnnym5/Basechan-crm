"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import * as XLSX from "xlsx";
import { 
  Building2, 
  Shield, 
  Plus,
  Trash2,
  History,
  FileSpreadsheet,
  MapPin,
  RefreshCw,
  ShieldAlert,
  UserCog,
  UserPlus,
  Eye,
  Megaphone,
  Bell,
  Download,
  AlertTriangle,
  Info,
  Power,
  Key,
  Settings2,
  ListTodo,
  Layers,
  Activity as PulseIcon,
  Search
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dbOps } from "@/lib/db";
import { collection, query, getDocs, orderBy, limit, doc, Timestamp, setDoc, updateDoc, deleteDoc, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { logSystemAction } from "@/lib/logger";
import { useNotices } from "@/hooks/useNotices";
import { cn, formatDateSafe } from "@/lib/utils";
import { CSVImportWizard } from "@/components/settings/CSVImportWizard";
import { EditStaffDialog } from "@/components/settings/EditStaffDialog";
import { AddStaffDialog } from "@/components/settings/AddStaffDialog";
import { errorEmitter, FirestorePermissionError } from "@/firebase";
import Link from "next/link";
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

/**
 * Agency Control Center
 * Mission-critical governance terminal for personnel, branches, and audit logs.
 * Optimized for high-density mobile and desktop execution.
 */
export default function SettingsPage() {
  const { toast } = useToast();
  const { isSuperAdmin, isAdmin, profile, viewAs, setViewAs } = useAuth();
  const { addNotice, notices, deleteNotice } = useNotices();
  
  const [staff, setStaff] = useState<any[]>([]);
  const [recoveryRequests, setRecoveryRequests] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [logFilter, setLogFilter] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [pipelineStages, setPipelineStages] = useState<string[]>(['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled']);
  const [customFields, setCustomFields] = useState<any[]>([]);

  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchLoc, setNewBranchLoc] = useState("");

  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeType, setNoticeType] = useState<'info' | 'warning' | 'critical'>("info");
  const [noticeTarget, setNoticeTarget] = useState<'all' | 'staff' | 'student'>("all");

  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  useEffect(() => {
    if (!isAdmin) return;

    const colRefUsers = collection(db, "users");
    const unsubStaff = onSnapshot(colRefUsers, (snap) => {
      const users = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStaff(users);
      setRecoveryRequests(users.filter(u => u.emergencyAccessRequested));
    }, async (err) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: colRefUsers.path, operation: 'list' }));
    });

    const colRefBranches = collection(db, "branches");
    const unsubBranches = onSnapshot(colRefBranches, (snap) => {
      setBranches(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, async (err) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: colRefBranches.path, operation: 'list' }));
    });

    const colRefLogs = collection(db, "system_logs");
    const qLogs = query(colRefLogs, orderBy("createdAt", "desc"), limit(100));
    const unsubLogs = onSnapshot(qLogs, (snap) => {
      setSystemLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, async (err) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: colRefLogs.path, operation: 'list' }));
    });

    const docRefSettings = doc(db, "settings", "global_config");
    const unsubSettings = onSnapshot(docRefSettings, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.pipelineStages) setPipelineStages(data.pipelineStages);
        if (data.customFields) setCustomFields(data.customFields);
      }
    }, async (err) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: docRefSettings.path, operation: 'get' }));
    });

    return () => {
      unsubStaff();
      unsubBranches();
      unsubLogs();
      unsubSettings();
    };
  }, [isAdmin]);

  const filteredLogs = systemLogs.filter(log => 
    log.action.toLowerCase().includes(logFilter.toLowerCase()) ||
    log.performedBy.toLowerCase().includes(logFilter.toLowerCase()) ||
    (log.details || "").toLowerCase().includes(logFilter.toLowerCase())
  );

  const handleUpdateSystemProtocol = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "global_config"), {
        pipelineStages,
        customFields,
        updatedAt: Timestamp.now()
      }, { merge: true });
      await logSystemAction("System Protocol Updated", "Global pipeline and field schema synchronized.", profile?.fullName || profile?.name || "Admin", "critical");
      toast({ title: "Protocol Synchronized", description: "Global agency configuration updated." });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed", description: "Protocol lock prevented changes." });
    } finally {
      setLoading(false);
    }
  };

  const handleGrantAccess = async (staffId: string, name: string) => {
    try {
      await updateDoc(doc(db, "users", staffId), {
        emergencyAccessGranted: true,
        updatedAt: Date.now()
      });
      await logSystemAction("Access Authorized", `Granted emergency bypass for: ${name}`, profile?.fullName || profile?.name || "Admin", "warning");
      toast({ title: "Bypass Authorized", description: `One-time entry link deployed for ${name}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Authorization Failed", description: "Registry link could not be established." });
    }
  };

  const handleDenyAccess = async (staffId: string) => {
    await updateDoc(doc(db, "users", staffId), {
      emergencyAccessRequested: false,
      updatedAt: Date.now()
    });
    toast({ title: "Request Dismissed", description: "Bypass request removed from queue." });
  };

  const handleToggleStaffStatus = async (staffId: string, currentStatus: boolean) => {
    try {
      const staffRef = doc(db, "users", staffId);
      await updateDoc(staffRef, { isActive: !currentStatus });
      toast({ title: "Authorization Synchronized", description: `Dossier ${currentStatus ? 'deactivated' : 'activated'}.` });
      await logSystemAction("Personnel Status Update", `Changed activation for ID: ${staffId}`, profile?.fullName || profile?.name || "Admin", currentStatus ? "critical" : "info");
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed", description: "Registry lock prevented modification." });
    }
  };

  const handleDeleteBranch = async (id: string) => {
    try {
      await deleteDoc(doc(db, "branches", id));
      toast({ title: "Node Decommissioned", description: "Regional hub removed from registry." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Could not purge branch node." });
    }
  };

  if (!isAdmin) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4 text-center p-6 bg-background">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-2">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-black tracking-tighter uppercase">Unauthorized Node</h2>
        <p className="text-muted-foreground max-w-sm font-black uppercase text-[10px] tracking-widest leading-relaxed">
          Access credentials insufficient for Agency Control. Attempts are recorded.
        </p>
        <Button asChild className="mt-4 font-black uppercase tracking-widest h-12 px-8">
          <Link href="/dashboard">Return to Hub</Link>
        </Button>
      </div>
    );
  }

  const handleAddBranch = async () => {
    if (!newBranchName.trim()) return;
    setLoading(true);
    try {
      const id = crypto.randomUUID();
      await setDoc(doc(db, "branches", id), {
        id,
        name: newBranchName.trim(),
        location: newBranchLoc.trim(),
        isActive: true,
        createdAt: Timestamp.now()
      });
      await logSystemAction("Branch Authorized", `Initialized regional node: ${newBranchName}`, profile?.fullName || profile?.name || "Admin");
      toast({ title: "Branch Authorized", description: `${newBranchName} added to agency nodes.` });
      setNewBranchName("");
      setNewBranchLoc("");
    } catch (e) {
      toast({ variant: "destructive", title: "Authorization Failed", description: "Could not create branch node." });
    } finally {
      setLoading(false);
    }
  };

  const handleAddNotice = async () => {
    if (!noticeTitle.trim() || !noticeContent.trim()) return;
    setLoading(true);
    try {
      await addNotice({
        title: noticeTitle.trim(),
        content: noticeContent.trim(),
        type: noticeType,
        target: noticeTarget
      });
      await logSystemAction("Broadcast Deployed", `Priority transmission: ${noticeTitle}`, profile?.fullName || profile?.name || "Admin", noticeType === 'critical' ? 'critical' : 'info');
      toast({ title: "Broadcast Transmitted", description: "Notice deployed to authorized targets." });
      setNoticeTitle("");
      setNoticeContent("");
    } catch (e) {
      toast({ variant: "destructive", title: "Broadcast Failed", description: "Terminal error during transmission." });
    } finally {
      setLoading(false);
    }
  };

  const handleExportXLSX = async () => {
    try {
      const students = await dbOps.getAll<any>("students");
      if (students.length === 0) {
        toast({ title: "Export Aborted", description: "Registry is empty." });
        return;
      }

      const data = students.map(s => ({
        "Dossier ID": s.id,
        "Full Name": s.name,
        "Email": s.email,
        "Phone": s.phone,
        "University": s.university || "TBD",
        "Program": s.program || s.course || "TBD",
        "Intake": s.intake,
        "Country": s.country,
        "Branch": s.branch || "Head Office",
        "Funnel Status": s.status,
        "POF Required": s.pofRequired || 0,
        "POF Current": s.pofCurrent || 0,
        "POF Status": s.pofStatus || 'Pending',
        "CAS Status": s.casStatus || 'Pending',
        "Visa Status": s.visaDecision || 'Pending'
      }));

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Student Registry");
      XLSX.writeFile(workbook, `BSIhub_Registry_Export_${format(new Date(), 'yyyyMMdd')}.xlsx`);
      
      toast({ title: "XLSX Manifest Generated", description: "Student registry exported successfully." });
      await logSystemAction("Data Export", "Student registry exported to XLSX", profile?.fullName || profile?.name || "Admin");
    } catch (error) {
      toast({ variant: "destructive", title: "Export Failed", description: "Data transmission interrupted." });
    }
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'critical':
      case 'error': return <AlertTriangle className="w-3.5 h-3.5 text-red-600" />;
      case 'warning': return <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />;
      default: return <Info className="w-3.5 h-3.5 text-primary" />;
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-foreground uppercase">Agency Control Center</h1>
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-widest mt-1">Personnel Command & Operational Governance</p>
        </div>
        {isSuperAdmin && (
          <div className="flex items-center gap-3 p-1 bg-muted rounded-xl border w-full sm:w-auto">
            <div className="flex items-center gap-2 px-3">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[9px] md:text-[10px] font-black uppercase text-slate-500">Simulate Role</span>
            </div>
            <Select value={viewAs || profile?.role} onValueChange={(val) => setViewAs(val === profile?.role ? null : val as any)}>
              <SelectTrigger className="h-8 flex-1 sm:w-32 text-[9px] font-black uppercase border-none bg-background shadow-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="superadmin" className="text-[9px] font-black uppercase">SuperAdmin</SelectItem>
                <SelectItem value="admin" className="text-[9px] font-black uppercase">Admin</SelectItem>
                <SelectItem value="counselor" className="text-[9px] font-black uppercase">Counselor</SelectItem>
                <SelectItem value="finance" className="text-[9px] font-black uppercase">Finance</SelectItem>
                <SelectItem value="student" className="text-[9px] font-black uppercase">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 md:mb-8 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Organization Dossier</TabsTrigger>
          <TabsTrigger value="protocol" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">System Protocol</TabsTrigger>
          <TabsTrigger value="branches" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Regional Hubs</TabsTrigger>
          <TabsTrigger value="broadcast" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Agency Broadcast</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest flex items-center gap-2 whitespace-nowrap">
            Personnel Command
            {(staff.some(u => !u.isActive || u.emergencyAccessRequested)) && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
          </TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Clinical Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                <Building2 className="w-5 h-5 text-primary" />
                Global Agency Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6 text-foreground">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Agency Identity Name</Label>
                  <Input defaultValue="Basechan International CRM" className="h-11 font-black bg-background" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Primary Governance Email</Label>
                  <Input defaultValue="admin@bsihub.com" className="h-11 font-black bg-background" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="protocol" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                  <Layers className="w-5 h-5 text-primary" />
                  Pipeline Funnel Protocol
                </CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase">Define the stages of student recruitment velocity.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Comma-Separated Stages</Label>
                  <Input 
                    value={pipelineStages.join(', ')} 
                    onChange={(e) => setPipelineStages(e.target.value.split(',').map(s => s.trim()))} 
                    className="h-12 font-black"
                  />
                </div>
                <div className="p-4 bg-slate-50 border rounded-xl flex flex-wrap gap-2">
                  {pipelineStages.map(s => (
                    <Badge key={s} variant="outline" className="bg-white text-[9px] font-black uppercase px-2">{s}</Badge>
                  ))}
                </div>
                <Button className="w-full h-11 font-black uppercase text-[10px] tracking-widest" onClick={handleUpdateSystemProtocol} disabled={loading}>
                  Commit Funnel Schema
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                  <Settings2 className="w-5 h-5 text-primary" />
                  Custom Field Registry
                </CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase">Authorized extensions for the student dossier.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-3">
                  {customFields.map((field, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                      <span className="text-[10px] font-black uppercase">{field.name} ({field.type})</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setCustomFields(customFields.filter((_, i) => i !== idx))}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  ))}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <Input placeholder="Field Name" id="new-field-name" className="h-9 text-[10px] font-bold" />
                    <Button size="sm" variant="outline" className="h-9 text-[9px] font-black uppercase" onClick={() => {
                      const nameInput = document.getElementById('new-field-name') as HTMLInputElement;
                      if (nameInput.value) {
                        setCustomFields([...customFields, { name: nameInput.value, type: 'text' }]);
                        nameInput.value = '';
                      }
                    }}><Plus className="w-3 h-3 mr-1" /> Add Field</Button>
                  </div>
                </div>
                <Button className="w-full h-11 font-black uppercase text-[10px] tracking-widest bg-slate-900 text-white" onClick={handleUpdateSystemProtocol} disabled={loading}>
                  Commit Field Registry
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="broadcast" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            <Card className="lg:col-span-1 border-none shadow-sm h-fit bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <Megaphone className="w-4 h-4 text-primary" />
                  Issue Transmission
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4 text-foreground">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Headline</Label>
                  <Input placeholder="System Alert..." className="font-black bg-background" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Payload Content</Label>
                  <Textarea placeholder="Details..." className="h-32 bg-background font-medium" value={noticeContent} onChange={(e) => setNoticeContent(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Tier</Label>
                    <Select value={noticeType} onValueChange={(val: any) => setNoticeType(val)}>
                      <SelectTrigger className="text-[10px] font-black uppercase bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="info" className="text-[10px] font-black uppercase">Info</SelectItem>
                        <SelectItem value="warning" className="text-[10px] font-black uppercase text-amber-600">Warning</SelectItem>
                        <SelectItem value="critical" className="text-[10px] font-black uppercase text-red-600">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Target Node</Label>
                    <Select value={noticeTarget} onValueChange={(val: any) => setNoticeTarget(val)}>
                      <SelectTrigger className="text-[10px] font-black uppercase bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-[10px] font-black uppercase">Universal</SelectItem>
                        <SelectItem value="staff" className="text-[10px] font-black uppercase">Staff Only</SelectItem>
                        <SelectItem value="student" className="text-[10px] font-black uppercase">Students Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full h-12 font-black uppercase text-[10px] tracking-widest mt-4 shadow-lg shadow-primary/20" onClick={handleAddNotice} disabled={loading}>
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Deploy Broadcast"}
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <Bell className="w-4 h-4 text-primary" />
                  Active Transmissions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 text-foreground">
                <div className="space-y-3">
                  {notices.map(notice => (
                    <div key={notice.id} className="p-4 border rounded-xl bg-background flex items-center justify-between group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-2 h-8 rounded-full", notice.type === 'critical' ? 'bg-red-600' : notice.type === 'warning' ? 'bg-amber-500' : 'bg-primary')} />
                        <div>
                          <p className="text-sm font-black text-foreground">{notice.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-[7px] uppercase font-black border-border">{notice.target}</Badge>
                            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{format(notice.createdAt, 'MMM d, h:mm a')}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteNotice(notice.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {notices.length === 0 && <p className="text-center py-12 text-[10px] font-black uppercase text-muted-foreground">No active transmissions.</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="branches" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                <MapPin className="w-5 h-5 text-primary" />
                Regional Node Registry
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6 text-foreground">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-2xl bg-muted/20">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Hub Name</Label>
                  <Input placeholder="Lagos Head Office" className="font-black bg-background" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Regional Code</Label>
                  <Input placeholder="NG-LOS" className="font-black bg-background" value={newBranchLoc} onChange={(e) => setNewBranchLoc(e.target.value)} />
                </div>
                <div className="flex items-end">
                  <Button className="w-full gap-2 font-black uppercase text-[10px] tracking-widest h-10 shadow-md" onClick={handleAddBranch} disabled={loading}>
                    <Plus className="w-4 h-4" /> Initialize Node
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-foreground">
                {branches.map(branch => (
                  <div key={branch.id} className="p-4 border rounded-xl bg-background flex items-center justify-between group hover:border-primary/30 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black">{branch.name}</p>
                        <p className="text-[10px] font-black text-muted-foreground uppercase">{branch.location}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="text-destructive opacity-0 group-hover:opacity-100" onClick={() => handleDeleteBranch(branch.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-8 mt-0">
          {/* Recovery Queue */}
          {recoveryRequests.length > 0 && (
            <Card className="border-none shadow-md bg-amber-50 dark:bg-amber-900/10 border-amber-200 animate-in fade-in zoom-in-95">
              <CardHeader className="pb-3">
                <CardTitle className="text-[10px] md:text-xs font-black uppercase tracking-widest flex items-center gap-2 text-amber-800 dark:text-amber-400">
                  <Key className="w-4 h-4" />
                  Access Recovery Queue
                </CardTitle>
                <CardDescription className="text-[9px] md:text-[10px] text-amber-700 dark:text-amber-500 font-bold uppercase">Pending Bypass Requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {recoveryRequests.map((req) => (
                  <div key={req.uid} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-amber-200 shadow-sm gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-black uppercase text-xs">
                        {(req.fullName || req.name || 'US').slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 dark:text-white">{req.fullName || req.name}</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">@{req.username} • {req.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button size="sm" variant="ghost" className="flex-1 sm:flex-none h-9 px-4 text-[10px] font-black uppercase text-slate-400" onClick={() => handleDenyAccess(req.uid)}>Dismiss</Button>
                      <Button size="sm" className="flex-1 sm:flex-none h-9 px-4 bg-amber-600 hover:bg-amber-700 text-white font-black uppercase text-[10px] gap-2" onClick={() => handleGrantAccess(req.uid, req.fullName || req.name)}>
                        Authorize Bypass
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                  <Shield className="w-5 h-5 text-primary" />
                  Authorized Personnel Registry
                </CardTitle>
              </div>
              <Button size="sm" className="w-full lg:w-auto gap-2 text-[10px] font-black uppercase tracking-widest h-9 px-4 shadow-md" onClick={() => setIsAddStaffOpen(true)}>
                <UserPlus className="w-3.5 h-3.5" /> Register Identity
              </Button>
            </CardHeader>
            <CardContent className="pt-6 text-foreground">
              <div className="space-y-3">
                {staff.map((user) => (
                  <div key={user.uid} className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-2xl transition-all shadow-sm gap-4", 
                    user.isActive ? "bg-background" : "bg-red-50/50 dark:bg-red-900/5 border-red-500/20"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs uppercase border shrink-0", 
                        user.isActive ? "bg-primary/10 text-primary border-primary/10" : "bg-red-100 text-red-700 border-red-200"
                      )}>
                        {(user.fullName || user.name || 'ST').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-black text-foreground">{user.fullName || user.name}</p>
                          {!user.isActive && <Badge className="bg-red-600 text-white text-[7px] h-4 font-black uppercase">Deactivated</Badge>}
                          {user.emergencyAccessRequested && <Badge className="bg-amber-500 text-white text-[7px] h-4 font-black uppercase animate-pulse">Bypass Requested</Badge>}
                        </div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">@{user.username} • {user.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-auto sm:ml-0">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className={cn("h-9 w-9", user.isActive ? "text-slate-400 hover:text-red-600" : "text-green-600")}
                        onClick={() => handleToggleStaffStatus(user.uid, user.isActive)}
                      >
                        <Power className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary" onClick={() => { setSelectedStaff(user); setIsEditStaffOpen(true); }}><UserCog className="w-4 h-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-8 mt-0">
          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 text-foreground">
                <History className="w-5 h-5 text-primary" />
                Clinical Audit Log Terminal
              </CardTitle>
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <Input 
                  placeholder="Filter logs..." 
                  className="h-8 pl-9 text-[10px] font-bold bg-background"
                  value={logFilter}
                  onChange={(e) => setLogFilter(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="pt-6 text-foreground">
              <div className="bg-background rounded-xl border overflow-x-auto">
                <Table className="min-w-[800px]">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-[9px] font-black uppercase tracking-widest w-10 text-center">Tier</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest">Operational Action</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest">Personnel</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest">Diagnostic Details</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest text-right">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow key={log.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors group">
                        <TableCell className="p-3 text-center">
                          <div className={cn(
                            "w-8 h-8 rounded-lg mx-auto flex items-center justify-center",
                            log.type === 'critical' ? 'bg-red-50' : log.type === 'warning' ? 'bg-amber-50' : 'bg-blue-50'
                          )}>
                            {getLogIcon(log.type)}
                          </div>
                        </TableCell>
                        <TableCell className="p-3">
                          <p className="text-[11px] font-black text-foreground uppercase tracking-tight">{log.action}</p>
                        </TableCell>
                        <TableCell className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[8px] font-black uppercase text-slate-500">
                              {log.performedBy.slice(0, 2)}
                            </div>
                            <span className="text-[10px] font-black uppercase text-muted-foreground">{log.performedBy}</span>
                          </div>
                        </TableCell>
                        <TableCell className="p-3">
                          <p className="text-[10px] font-medium text-slate-500 leading-relaxed max-w-[300px] line-clamp-2 italic">
                            "{log.details}"
                          </p>
                        </TableCell>
                        <TableCell className="p-3 text-right">
                          <p className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">
                            {formatDateSafe(log.createdAt?.toDate?.() || log.createdAt, 'MMM d, HH:mm:ss')}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredLogs.length === 0 && <TableRow><TableCell colSpan={5} className="h-32 text-center text-[10px] font-black uppercase text-muted-foreground italic border-2 border-dashed">No log entries identified.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3 text-foreground">
                  <FileSpreadsheet className="w-5 h-5 text-primary" /> Data Manifest Export
                </CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase mt-1">Export full student registry to clinical XLSX format.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <Button className="w-full bg-primary font-black uppercase text-[10px] tracking-widest h-12 shadow-lg gap-3" onClick={handleExportXLSX}>
                  <Download className="w-4 h-4" />
                  Generate Excel Dossier
                </Button>
              </CardContent>
            </Card>
            <CSVImportWizard />
          </div>
        </TabsContent>
      </Tabs>

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={() => {}} />
    </div>
  );
}
