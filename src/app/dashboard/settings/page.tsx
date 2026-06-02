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
  ShieldAlert,
  UserCog,
  UserPlus,
  Eye,
  Megaphone,
  Bell,
  Download,
  AlertTriangle,
  Power,
  Layers,
  Search,
  MapPin,
  Globe,
  Database,
  Users,
  CheckCircle2,
  Loader2,
  Zap,
  Handshake,
  GraduationCap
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
} from "@/table";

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

/**
 * Settings & Control Center
 * Upgraded with Differentiated Personnel CRUD and Account Filtering.
 */
export default function SettingsPage() {
  const { toast } = useToast();
  const { isSuperAdmin, isAdmin, profile, viewAs, setViewAs } = useAuth();
  const { addNotice, notices, deleteNotice } = useNotices();
  
  const [users, setUsers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [pipelineStages, setPipelineStages] = useState<string[]>(['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled']);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeType, setNoticeType] = useState<'info' | 'warning' | 'critical'>("info");
  const [noticeTarget, setNoticeTarget] = useState<'all' | 'staff' | 'student'>("all");

  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchLoc, setNewBranchLoc] = useState("");

  const [provisioningList, setProvisioningList] = useState(PROVISIONING_LIST.join('\n'));
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisioningStatus, setProvisioningStatus] = useState<any[]>([]);

  useEffect(() => {
    if (!isAdmin) return;

    const colRefUsers = collection(db, "users");
    const unsubStaff = onSnapshot(colRefUsers, (snap) => {
      const allUsers = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(allUsers);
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

    return () => {
      unsubStaff();
      unsubBranches();
      unsubLogs();
    };
  }, [isAdmin]);

  // Personnel Grouping Logic
  const staffMembers = users.filter(u => ['superadmin', 'admin', 'counselor', 'operations', 'finance', 'staff'].includes(u.role));
  const partnerMembers = users.filter(u => ['agent', 'sub-agent'].includes(u.role));
  const studentMembers = users.filter(u => ['student', 'parent'].includes(u.role));

  const handleToggleStaffStatus = async (staffId: string, currentStatus: boolean) => {
    try {
      const staffRef = doc(db, "users", staffId);
      await updateDoc(staffRef, { isActive: !currentStatus });
      toast({ title: "Status Protocol Updated", description: `Account accessibility modified.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Fault", description: "Authorization update failed." });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("CRITICAL: Permanent removal of this dossier? This cannot be undone.")) return;
    try {
      await deleteDoc(doc(db, "users", userId));
      await logSystemAction("Account Purged", `User ID ${userId} removed from registry.`, profile?.fullName || "Admin", "critical");
      toast({ title: "Dossier Purged", description: "Record has been permanently removed from the registry." });
    } catch (e) {
      toast({ variant: "destructive", title: "Access Fault", description: "Administrative override failed." });
    }
  };

  const handleBatchProvision = async () => {
    const emails = provisioningList.split('\n').map(e => e.trim()).filter(e => e.includes('@'));
    if (emails.length === 0) return;

    setIsProvisioning(true);
    setProvisioningStatus([]);
    
    for (const email of emails) {
      const result = await createBatchStaffAccount(email);
      setProvisioningStatus(prev => [...prev, result]);
    }

    await logSystemAction(
      "Batch Provisioning Complete", 
      `Processed ${emails.length} staff dossiers.`, 
      profile?.fullName || "Admin",
      "critical"
    );

    setIsProvisioning(false);
    toast({ title: "Provisioning Complete", description: `Successfully processed ${emails.length} accounts.` });
  };

  const handleAddBranch = async () => {
    if (!newBranchName || !newBranchLoc) return;
    setLoading(true);
    try {
      await addDoc(collection(db, "branches"), {
        name: newBranchName,
        location: newBranchLoc,
        createdAt: Timestamp.now(),
        agencyId: profile?.agencyId || 'BSI_GLOBAL_DEFAULT'
      });
      setNewBranchName(""); setNewBranchLoc("");
      toast({ title: "Branch Added", description: `${newBranchName} added to the agency network.` });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProtocol = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "global_config"), {
        pipelineStages,
        updatedAt: Timestamp.now(),
        agencyId: profile?.agencyId || 'BSI_GLOBAL_DEFAULT'
      }, { merge: true });
      await logSystemAction("Settings Updated", "Global settings updated.", profile?.fullName || "Admin", "critical");
      toast({ title: "Settings Saved", description: "Global configuration updated successfully." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save settings." });
    } finally {
      setLoading(false);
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
        "ID": s.id, "Name": s.name, "Email": s.email, "Phone": s.phone,
        "University": s.university || "TBD", "Program": s.program || "TBD",
        "Status": s.status, "Branch": s.branch || "Head Office"
      }));
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
      XLSX.writeFile(workbook, `basechan_Export_${format(new Date(), 'yyyyMMdd')}.xlsx`);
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
          Personnel authorization required.
        </p>
        <Button asChild className="mt-4 font-black uppercase tracking-widest h-12 px-8">
          <Link href="/dashboard">Back to Home</Link>
        </Button>
      </div>
    );
  }

  const UserRegistryList = ({ members, type }: { members: any[], type: 'Staff' | 'Partner' | 'Student' }) => (
    <div className="space-y-3">
      {members.map((user) => (
        <div key={user.uid || user.id} className={cn(
          "flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-2xl transition-all shadow-sm gap-4 group", 
          user.isActive ? "bg-background" : "bg-red-50/50 border-red-500/20"
        )}>
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs uppercase border shrink-0", 
              user.isActive ? "bg-primary/10 text-primary border-primary/10" : "bg-red-100 text-red-700"
            )}>
              {(user.fullName || user.name || 'US').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-black text-foreground uppercase truncate">{user.fullName || user.name}</p>
                {type === 'Partner' && user.organisationName && (
                  <Badge variant="outline" className="text-[7px] font-black uppercase bg-blue-50 text-blue-700 border-blue-100">
                    {user.organisationName}
                  </Badge>
                )}
              </div>
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">
                @{user.username || 'user'} • {user.role} • {user.branch || 'Head Office'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("h-9 w-9", user.isActive ? "text-slate-400 hover:text-red-600" : "text-green-600")} 
              onClick={() => handleToggleStaffStatus(user.uid || user.id, user.isActive)}
            >
              <Power className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9 text-muted-foreground hover:text-primary" 
              onClick={() => { setSelectedStaff(user); setIsEditStaffOpen(true); }}
            >
              <UserCog className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100" 
              onClick={() => handleDeleteUser(user.uid || user.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
      {members.length === 0 && (
        <div className="py-12 text-center border-2 border-dashed rounded-3xl">
          <Users className="w-10 h-10 text-slate-200 mx-auto mb-2" />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No {type} dossiers identified.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6 md:space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-foreground uppercase">Settings</h1>
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-widest mt-1">basechan crm Agency Protocols</p>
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
                <SelectItem value="student" className="text-[9px] font-black uppercase">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 md:mb-8 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Agency Info</TabsTrigger>
          <TabsTrigger value="hubs" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Branches</TabsTrigger>
          <TabsTrigger value="protocol" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Workflow</TabsTrigger>
          <TabsTrigger value="broadcast" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Broadcasts</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Registry CRUD</TabsTrigger>
          <TabsTrigger value="provisioning" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Provisioning</TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest whitespace-nowrap">Data Management</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                <Building2 className="w-5 h-5 text-primary" />
                Agency Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Agency Name</Label>
                  <Input defaultValue="basechan crm" className="h-11 font-black bg-background" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Support Email</Label>
                  <Input defaultValue="support@basechancrm.com" className="h-11 font-black bg-background" />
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
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteDoc(doc(db, "branches", hub.id))}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="protocol" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm bg-card max-w-2xl">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                <Layers className="w-5 h-5 text-primary" />
                Workflow Protocol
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
                Save Workflow
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="broadcast" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            <Card className="lg:col-span-1 border-none shadow-sm h-fit bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-primary" />
                  New Broadcast
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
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
                  addNotice({ 
                    title: noticeTitle, content: noticeContent, type: noticeType, 
                    target: noticeTarget, agencyId: profile?.agencyId || 'BSI_GLOBAL_DEFAULT'
                  });
                  setNoticeTitle(""); setNoticeContent("");
                  toast({ title: "Broadcast Sent", description: "Message published to dashboard." });
                }} disabled={loading}>
                  Send Broadcast
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Bell className="w-4 h-4 text-primary" />
                  Active Broadcasts
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {notices.map(notice => (
                    <div key={notice.id} className="p-4 border rounded-xl bg-background flex items-center justify-between group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-2 h-8 rounded-full", notice.type === 'critical' ? 'bg-red-600' : 'bg-primary')} />
                        <div>
                          <p className="text-sm font-black text-foreground uppercase">{notice.title}</p>
                          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{format(notice.createdAt, 'MMM d, h:mm a')}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteNotice(notice.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-8 mt-0">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                <Shield className="w-5 h-5 text-primary" />
                Staff & Partner Registry
              </CardTitle>
              <Button size="sm" className="w-full lg:w-auto gap-2 text-[10px] font-black uppercase tracking-widest h-9 px-4 shadow-md" onClick={() => setIsAddStaffOpen(true)}>
                <UserPlus className="w-3.5 h-3.5" /> Register Account
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              <Tabs defaultValue="agency" className="w-full">
                <TabsList className="bg-slate-100 p-1 rounded-xl h-11 w-full sm:w-auto mb-6">
                  <TabsTrigger value="agency" className="rounded-lg font-black uppercase text-[9px] tracking-widest flex items-center gap-2">
                    <Shield className="w-3 h-3" /> Agency Personnel
                  </TabsTrigger>
                  <TabsTrigger value="partners" className="rounded-lg font-black uppercase text-[9px] tracking-widest flex items-center gap-2">
                    <Handshake className="w-3 h-3" /> Recruitment Partners
                  </TabsTrigger>
                  <TabsTrigger value="students" className="rounded-lg font-black uppercase text-[9px] tracking-widest flex items-center gap-2">
                    <GraduationCap className="w-3 h-3" /> Student Accounts
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="agency" className="mt-0">
                  <UserRegistryList members={staffMembers} type="Staff" />
                </TabsContent>
                <TabsContent value="partners" className="mt-0">
                  <UserRegistryList members={partnerMembers} type="Partner" />
                </TabsContent>
                <TabsContent value="students" className="mt-0">
                  <UserRegistryList members={studentMembers} type="Student" />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="provisioning" className="space-y-6 mt-0">
          <Card className="border-none shadow-xl bg-card overflow-hidden">
            <div className="h-1.5 bg-primary"></div>
            <CardHeader className="bg-muted/10 border-b">
              <CardTitle className="text-lg font-black uppercase tracking-widest">Batch Staff Provisioning</CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Authorized bulk credential initialization node.</CardDescription>
            </CardHeader>
            <CardContent className="pt-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Target Email Matrix</Label>
                  <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[8px] font-black">PASSWORD: 00000000</Badge>
                </div>
                <Textarea 
                  value={provisioningList} 
                  onChange={(e) => setProvisioningList(e.target.value)}
                  className="min-h-[200px] font-mono text-[11px] bg-slate-50 border-slate-200"
                  placeholder="Enter emails, one per line..."
                  disabled={isProvisioning}
                />
              </div>

              <Button 
                className="w-full h-14 font-black uppercase tracking-widest shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90"
                onClick={handleBatchProvision}
                disabled={isProvisioning || !provisioningList.trim()}
              >
                {isProvisioning ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Provisioning Matrix...</> : <><Zap className="w-5 h-5 mr-2" /> Execute Batch Provisioning</>}
              </Button>

              {provisioningStatus.length > 0 && (
                <div className="space-y-3 pt-6 border-t">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Transmission Log</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {provisioningStatus.map((status, i) => (
                      <div key={i} className={cn("p-3 rounded-xl border flex items-center justify-between gap-3", status.success ? "bg-green-50 border-green-100" : "bg-red-50 border-red-100")}>
                        <div className="min-w-0">
                          <p className="text-[11px] font-black text-slate-900 truncate uppercase">{status.email}</p>
                          <p className="text-[9px] font-bold text-slate-500 uppercase">{status.success ? `Identity: ${status.name}` : status.error}</p>
                        </div>
                        {status.success ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <AlertTriangle className="w-4 h-4 text-red-600" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-8 mt-0">
          <DataMigrationHub />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <CSVImportWizard />
            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                  <FileSpreadsheet className="w-5 h-5 text-primary" /> Data Export (Excel)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <Button className="w-full bg-primary font-black uppercase text-[10px] tracking-widest h-12 shadow-lg gap-3" onClick={handleExportXLSX}>
                  <Download className="w-4 h-4" /> Download Student Manifest
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={() => {}} />
    </div>
  );
}
