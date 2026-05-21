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
  Settings2,
  Layers,
  Search,
  MapPin,
  Globe,
  Database
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dbOps } from "@/lib/db";
import { collection, query, orderBy, limit, doc, Timestamp, setDoc, updateDoc, onSnapshot, addDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { logSystemAction } from "@/lib/logger";
import { useNotices } from "@/hooks/useNotices";
import { cn, formatDateSafe } from "@/lib/utils";
import { CSVImportWizard } from "@/components/settings/CSVImportWizard";
import { EditStaffDialog } from "@/components/settings/EditStaffDialog";
import { AddStaffDialog } from "@/components/settings/AddStaffDialog";
import { DataMigrationHub } from "@/components/settings/DataMigrationHub";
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
 * Settings & Control Center
 */
export default function SettingsPage() {
  const { toast } = useToast();
  const { isSuperAdmin, isAdmin, profile, viewAs, setViewAs } = useAuth();
  const { addNotice, notices, deleteNotice } = useNotices();
  
  const [staff, setStaff] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [logFilter, setLogFilter] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [pipelineStages, setPipelineStages] = useState<string[]>(['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled']);
  const [customFields, setCustomFields] = useState<any[]>([]);

  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeType, setNoticeType] = useState<'info' | 'warning' | 'critical'>("info");
  const [noticeTarget, setNoticeTarget] = useState<'all' | 'staff' | 'student'>("all");

  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchLoc, setNewBranchLoc] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    const colRefUsers = collection(db, "users");
    const unsubStaff = onSnapshot(colRefUsers, (snap) => {
      const users = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStaff(users);
    }, (err) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: colRefUsers.path, operation: 'list' }));
    });

    const colRefBranches = collection(db, "branches");
    const unsubBranches = onSnapshot(colRefBranches, (snap) => {
      setBranches(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const colRefLogs = collection(db, "system_logs");
    const qLogs = query(colRefLogs, orderBy("createdAt", "desc"), limit(100));
    const unsubLogs = onSnapshot(qLogs, (snap) => {
      setSystemLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: colRefLogs.path, operation: 'list' }));
    });

    const docRefSettings = doc(db, "settings", "global_config");
    const unsubSettings = onSnapshot(docRefSettings, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.pipelineStages) setPipelineStages(data.pipelineStages);
        if (data.customFields) setCustomFields(data.customFields);
      }
    }, (err) => {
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

  const handleAddBranch = async () => {
    if (!newBranchName || !newBranchLoc) return;
    setLoading(true);
    try {
      await addDoc(collection(db, "branches"), {
        name: newBranchName,
        location: newBranchLoc,
        createdAt: Timestamp.now()
      });
      setNewBranchName(""); setNewBranchLoc("");
      toast({ title: "Branch Added", description: `${newBranchName} added to the agency network.` });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBranch = async (id: string) => {
    if (!confirm("Remove this branch?")) return;
    await deleteDoc(doc(db, "branches", id));
    toast({ variant: "destructive", title: "Branch Removed", description: "Branch record deleted." });
  };

  const handleUpdateProtocol = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "global_config"), {
        pipelineStages,
        customFields,
        updatedAt: Timestamp.now()
      }, { merge: true });
      await logSystemAction("Settings Updated", "Global settings updated.", profile?.fullName || profile?.name || "Admin", "critical");
      toast({ title: "Settings Saved", description: "Global configuration updated successfully." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save settings." });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStaffStatus = async (staffId: string, currentStatus: boolean) => {
    try {
      const staffRef = doc(db, "users", staffId);
      await updateDoc(staffRef, { isActive: !currentStatus });
      toast({ title: "Updated", description: `Staff ${currentStatus ? 'deactivated' : 'activated'}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to update status." });
    }
  };

  const handleExportXLSX = async () => {
    try {
      const students = await dbOps.getAll<any>("students");
      if (students.length === 0) {
        toast({ title: "No Data", description: "No students to export." });
        return;
      }

      const data = students.map(s => ({
        "ID": s.id,
        "Name": s.name,
        "Email": s.email,
        "Phone": s.phone,
        "University": s.university || "TBD",
        "Program": s.program || "TBD",
        "Status": s.status,
        "Branch": s.branch || "Head Office"
      }));

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
      XLSX.writeFile(workbook, `BSIhub_Export_${format(new Date(), 'yyyyMMdd')}.xlsx`);
      
      toast({ title: "Export Success", description: "Data exported to Excel file." });
    } catch (error) {
      toast({ variant: "destructive", title: "Export Failed", description: "Could not generate export." });
    }
  };

  if (!isAdmin) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4 text-center p-6 bg-background">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-2">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-black tracking-tighter uppercase">Access Denied</h2>
        <p className="text-muted-foreground max-w-sm font-black uppercase text-[10px] tracking-widest leading-relaxed">
          You are not authorized to view this page.
        </p>
        <Button asChild className="mt-4 font-black uppercase tracking-widest h-12 px-8">
          <Link href="/dashboard">Back to Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-foreground uppercase">Settings</h1>
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-widest mt-1">Agency Configuration & Protocols</p>
        </div>
        {isSuperAdmin && (
          <div className="flex items-center gap-3 p-1 bg-muted rounded-xl border w-full sm:w-auto">
            <div className="flex items-center gap-2 px-3">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[9px] md:text-[10px] font-black uppercase text-slate-500">Preview As</span>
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
                <SelectItem value="agent" className="text-[9px] font-black uppercase">Agent</SelectItem>
                <SelectItem value="sub-agent" className="text-[9px] font-black uppercase">Sub-Agent</SelectItem>
                <SelectItem value="student" className="text-[9px] font-black uppercase">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 md:mb-8 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Agency Info</TabsTrigger>
          <TabsTrigger value="hubs" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Branches</TabsTrigger>
          <TabsTrigger value="protocol" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Workflow</TabsTrigger>
          <TabsTrigger value="broadcast" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Broadcasts</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest flex items-center gap-2 whitespace-nowrap">Staff List</TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Data Management</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                <Building2 className="w-5 h-5 text-primary" />
                Agency Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6 text-foreground">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Agency Name</Label>
                  <Input defaultValue="Basechan International" className="h-11 font-black bg-background" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Support Email</Label>
                  <Input defaultValue="support@bsihub.com" className="h-11 font-black bg-background" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hubs" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 border-none shadow-sm bg-card h-fit">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  Add Branch
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Branch Name</Label>
                  <Input placeholder="e.g. Lagos Office" className="font-bold" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Location</Label>
                  <Input placeholder="e.g. Nigeria" className="font-bold" value={newBranchLoc} onChange={(e) => setNewBranchLoc(e.target.value)} />
                </div>
                <Button className="w-full font-black uppercase text-[10px] tracking-widest h-11" onClick={handleAddBranch} disabled={loading || !newBranchName}>
                  Save Branch
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary" />
                  Active Branches
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {branches.map(hub => (
                    <div key={hub.id} className="p-4 border rounded-2xl flex items-center justify-between group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-foreground uppercase">{hub.name}</p>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase">{hub.location}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => handleDeleteBranch(hub.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {branches.length === 0 && <p className="text-center py-12 text-[10px] font-black uppercase text-muted-foreground">No branches added yet.</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="protocol" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                  <Layers className="w-5 h-5 text-primary" />
                  Application Pipeline Stages
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Pipeline Stages (comma separated)</Label>
                  <Input 
                    value={pipelineStages.join(', ')} 
                    onChange={(e) => setPipelineStages(e.target.value.split(',').map(s => s.trim()))} 
                    className="h-12 font-black"
                  />
                </div>
                <Button className="w-full h-11 font-black uppercase text-[10px] tracking-widest shadow-lg" onClick={handleUpdateProtocol} disabled={loading}>
                  Save Pipeline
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
                  New Broadcast
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4 text-foreground">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Title</Label>
                  <Input placeholder="Enter title..." className="font-black bg-background" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Message</Label>
                  <Textarea placeholder="Enter message..." className="h-32 bg-background font-medium" value={noticeContent} onChange={(e) => setNoticeContent(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Target Audience</Label>
                  <Select value={noticeTarget} onValueChange={(v: any) => setNoticeTarget(v)}>
                    <SelectTrigger className="h-10 text-[10px] font-black uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="text-[10px] font-black uppercase">Everyone</SelectItem>
                      <SelectItem value="staff" className="text-[10px] font-black uppercase">Staff Only</SelectItem>
                      <SelectItem value="student" className="text-[10px] font-black uppercase">Students Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full h-12 font-black uppercase text-[10px] tracking-widest mt-4 shadow-lg shadow-primary/20" onClick={() => {
                  if (!noticeTitle.trim()) return;
                  addNotice({ title: noticeTitle, content: noticeContent, type: noticeType, target: noticeTarget });
                  setNoticeTitle(""); setNoticeContent("");
                  toast({ title: "Broadcast Sent", description: "Message published to dashboard." });
                }} disabled={loading}>
                  Send Broadcast
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <Bell className="w-4 h-4 text-primary" />
                  Active Broadcasts
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 text-foreground">
                <div className="space-y-3">
                  {notices.map(notice => (
                    <div key={notice.id} className="p-4 border rounded-xl bg-background flex items-center justify-between group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-2 h-8 rounded-full", notice.type === 'critical' ? 'bg-red-600' : 'bg-primary')} />
                        <div>
                          <p className="text-sm font-black text-foreground uppercase">{notice.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{format(notice.createdAt, 'MMM d, h:mm a')} • Target: {notice.target}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteNotice(notice.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {notices.length === 0 && <p className="text-center py-12 text-[10px] font-black uppercase text-muted-foreground">No active broadcasts.</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-8 mt-0">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                  <Shield className="w-5 h-5 text-primary" />
                  Staff Registry
                </CardTitle>
              </div>
              <Button size="sm" className="w-full lg:w-auto gap-2 text-[10px] font-black uppercase tracking-widest h-9 px-4 shadow-md" onClick={() => setIsAddStaffOpen(true)}>
                <UserPlus className="w-3.5 h-3.5" /> Add Staff Member
              </Button>
            </CardHeader>
            <CardContent className="pt-6 text-foreground">
              <div className="space-y-3">
                {staff.map((user) => (
                  <div key={user.uid} className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-2xl transition-all shadow-sm gap-4", 
                    user.isActive ? "bg-background" : "bg-red-50/50 border-red-500/20"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs uppercase border shrink-0", 
                        user.isActive ? "bg-primary/10 text-primary border-primary/10" : "bg-red-100 text-red-700"
                      )}>
                        {(user.fullName || user.name || 'ST').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex wrap items-center gap-2">
                          <p className="text-sm font-black text-foreground">{user.fullName || user.name}</p>
                          {!user.isActive && <Badge className="bg-red-600 text-white text-[7px] h-4 font-black uppercase">Inactive</Badge>}
                        </div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">@{user.username || 'user'} • {user.role} • {user.branch || 'Head Office'}</p>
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
          <div className="grid grid-cols-1 gap-8">
            <DataMigrationHub />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <CSVImportWizard />
              
              <Card className="border-none shadow-sm bg-card">
                <CardHeader className="bg-muted/30 border-b">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3 text-foreground">
                    <FileSpreadsheet className="w-5 h-5 text-primary" /> Data Export (Excel)
                  </CardTitle>
                  <CardDescription className="text-[9px] font-bold uppercase mt-1">Export student registry to Excel for reporting.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <Button className="w-full bg-primary font-black uppercase text-[10px] tracking-widest h-12 shadow-lg gap-3" onClick={handleExportXLSX}>
                    <Download className="w-4 h-4" />
                    Download Students List
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="border-none shadow-sm bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 text-foreground">
                <History className="w-5 h-5 text-primary" />
                Registry Activity Logs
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
                      <TableHead className="text-[9px] font-black uppercase tracking-widest">Type</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest">Action</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest">User</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest">Details</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest text-right">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow key={log.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors group">
                        <TableCell className="p-3">
                          <Badge variant="outline" className={cn("text-[7px] font-black uppercase", log.type === 'critical' ? 'text-red-600' : 'text-primary')}>
                            {log.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="p-3">
                          <p className="text-[11px] font-black text-foreground uppercase">{log.action}</p>
                        </TableCell>
                        <TableCell className="p-3">
                          <span className="text-[10px] font-black uppercase text-muted-foreground">{log.performedBy}</span>
                        </TableCell>
                        <TableCell className="p-3">
                          <p className="text-[10px] font-medium text-slate-500 line-clamp-1 italic">
                            "{log.details}"
                          </p>
                        </TableCell>
                        <TableCell className="p-3 text-right">
                          <p className="text-[10px] font-black uppercase text-slate-400">
                            {formatDateSafe(log.createdAt?.toDate?.() || log.createdAt, 'MMM d, HH:mm')}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={() => {}} />
    </div>
  );
}
