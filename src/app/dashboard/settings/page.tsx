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
  Kanban, 
  Download, 
  Plus,
  Trash2,
  GripVertical,
  History,
  FileSpreadsheet,
  MapPin,
  Library,
  XCircle,
  RefreshCw,
  ChevronDown,
  UserCheck,
  UserX,
  ShieldAlert,
  UserCog,
  Key,
  UserPlus,
  Eye,
  Settings2,
  Map,
  Megaphone,
  Bell
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dbOps } from "@/lib/db";
import { collection, query, getDocs, orderBy, limit, doc, updateDoc, Timestamp, deleteDoc, setDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { logSystemAction } from "@/lib/logger";
import { useInstitutes } from "@/hooks/useInstitutes";
import { useNotices } from "@/hooks/useNotices";
import { cn } from "@/lib/utils";
import { CSVImportWizard } from "@/components/settings/CSVImportWizard";
import { EditStaffDialog } from "@/components/settings/EditStaffDialog";
import { AddStaffDialog } from "@/components/settings/AddStaffDialog";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export default function SettingsPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const { isSuperAdmin, isAdmin, profile, viewAs, setViewAs } = useAuth();
  const { institutes, addInstitute, deleteInstitute, updateInstitute, refresh } = useInstitutes();
  const { notices, addNotice, deleteNotice } = useNotices();
  
  const [staff, setStaff] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [newInstName, setNewInstName] = useState("");
  const [newInstLoc, setNewInstLoc] = useState("");
  const [newCourse, setNewCourse] = useState("");

  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchLoc, setNewBranchLoc] = useState("");

  // Broadcast State
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeType, setNoticeType] = useState<'info' | 'warning' | 'critical'>("info");
  const [noticeTarget, setNoticeTarget] = useState<'all' | 'staff' | 'student'>("all");

  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  const fetchStaff = async () => {
    try {
      const q = query(collection(db, "users"), limit(50));
      const snap = await getDocs(q);
      const users = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStaff(users);
    } catch (e) {
      console.error("Failed to fetch staff:", e);
    }
  };

  const fetchBranches = async () => {
    try {
      const q = query(collection(db, "branches"), limit(20));
      const snap = await getDocs(q);
      setBranches(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (e) {
      // Fallback
    }
  };

  const fetchLogs = async () => {
    try {
      const q = query(collection(db, "system_logs"), orderBy("createdAt", "desc"), limit(10));
      const snap = await getDocs(q);
      const logs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSystemLogs(logs);
    } catch (e) {
      // Fallback silently
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchStaff();
      fetchLogs();
      fetchBranches();
    }
  }, [db, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4 text-center p-6">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-2">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Unauthorized Node</h2>
        <p className="text-slate-500 max-w-sm font-medium uppercase text-[10px] tracking-widest leading-relaxed">
          Your security token does not grant access to Agency Control. Access attempts are recorded in the system audit log.
        </p>
        <Button asChild className="mt-4 font-black uppercase tracking-widest h-12 px-8">
          <Link href="/dashboard">Return to Authorized Hub</Link>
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
      toast({ title: "Branch Authorized", description: `${newBranchName} added to agency nodes.` });
      setNewBranchName("");
      setNewBranchLoc("");
      fetchBranches();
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
      toast({ title: "Broadcast Transmitted", description: "Notice is now visible to authorized targets." });
      setNoticeTitle("");
      setNoticeContent("");
    } catch (e) {
      toast({ variant: "destructive", title: "Broadcast Failed", description: "Terminal error during transmission." });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBranch = async (id: string) => {
    if (!confirm("Permanently decommission this branch node?")) return;
    await deleteDoc(doc(db, "branches", id));
    fetchBranches();
  };

  const handleEditStaff = (user: any) => {
    setSelectedStaff(user);
    setIsEditStaffOpen(true);
  };

  const handleDeleteStaff = async (uid: string) => {
    if (!isSuperAdmin || uid === profile?.uid) {
      toast({
        variant: "destructive",
        title: "Action Restricted",
        description: "Self-deletion or unauthorized purging is blocked by terminal safety protocols."
      });
      return;
    }
    
    if (!confirm("Are you sure you want to permanently purge this personnel record? This action cannot be undone.")) return;

    setLoading(true);
    try {
      const userRef = doc(db, "users", uid);
      await deleteDoc(userRef);
      await logSystemAction(
        "Personnel Record Purged", 
        `User ${uid} was removed from the agency registry`, 
        profile?.name || "SuperAdmin",
        'critical'
      );
      toast({ title: "Dossier Purged", description: "The personnel record has been permanently removed." });
      fetchStaff();
    } catch (error) {
      toast({ variant: "destructive", title: "Purge Failed", description: "Security constraints blocked the record deletion." });
    } finally {
      setLoading(false);
    }
  };

  const handleAddInstitute = async () => {
    if (!newInstName.trim()) return;
    await addInstitute({
      name: newInstName,
      country: newInstLoc,
      intakeStatus: "Open",
      programmes: []
    });
    setNewInstName("");
    setNewInstLoc("");
    toast({ title: "School Registered", description: `${newInstName} added to registry.` });
  };

  const handleAddCourse = async (instId: string) => {
    if (!newCourse.trim()) return;
    const inst = institutes.find(i => i.id === instId);
    if (!inst) return;
    
    const updatedProgrammes = [...(inst.programmes || []), {
      name: newCourse.trim(),
      requirement: "Standard Entry",
      status: "Available",
      tuition: "TBD"
    }];
    await updateInstitute(instId, { programmes: updatedProgrammes });
    setNewCourse("");
    toast({ title: "Programme Added", description: "Standardized programme added to school profile." });
  };

  const handleRemoveCourse = async (instId: string, courseName: string) => {
    const inst = institutes.find(i => i.id === instId);
    if (!inst) return;
    
    const updatedProgrammes = (inst.programmes || []).filter(c => c.name !== courseName);
    await updateInstitute(instId, { programmes: updatedProgrammes });
  };

  const handleUpdateRole = async (uid: string, newRole: string) => {
    if (!isSuperAdmin) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { role: newRole, updatedAt: Timestamp.now() });
      await logSystemAction(
        "Security Token Update", 
        `Role for user ${uid} changed to ${newRole}`, 
        profile?.name || "SuperAdmin"
      );
      toast({ title: "Authorization Updated", description: `Personnel role changed to ${newRole}.` });
      fetchStaff();
    } catch (error) {
      toast({ variant: "destructive", title: "Update Failed", description: "Security constraints blocked the operation." });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (uid: string, statusStr: string) => {
    if (!isSuperAdmin) return;
    const newStatus = statusStr === 'active';
    setLoading(true);
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { isActive: newStatus, updatedAt: Timestamp.now() });
      await logSystemAction(
        "Access Protocol Update", 
        `User ${uid} status changed to ${newStatus ? 'Authorized' : 'Deactivated'}`, 
        profile?.name || "SuperAdmin"
      );
      toast({ title: "Status Synchronized", description: "Personnel access has been updated." });
      fetchStaff();
    } catch (error) {
      toast({ variant: "destructive", title: "Update Failed", description: "Operational bypass unsuccessful." });
    } finally {
      setLoading(false);
    }
  };

  const handleGrantEmergencyAccess = async (uid: string) => {
    if (!isSuperAdmin) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { 
        emergencyAccessGranted: true, 
        emergencyAccessRequested: false,
        updatedAt: Timestamp.now() 
      });
      await logSystemAction(
        "Emergency Bypass Authorized", 
        `Emergency access granted to user ${uid}`, 
        profile?.name || "SuperAdmin",
        'warning'
      );
      toast({ title: "Bypass Authorized", description: "User can now enter terminal via recovery node." });
      fetchStaff();
    } catch (error) {
      toast({ variant: "destructive", title: "Protocol Failed", description: "Access grant interrupted." });
    } finally {
      setLoading(false);
    }
  };

  const handleSyncDatabase = async () => {
    setLoading(true);
    try {
      await refresh();
      toast({ title: "Registry Synchronized", description: "School profiles pulled from authorized Firestore collection." });
    } catch (error) {
      toast({ variant: "destructive", title: "Sync Failed", description: "Could not connect to remote schools registry." });
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const students = await dbOps.getAll<any>("students");
      if (students.length === 0) {
        toast({ title: "Export Aborted", description: "Registry is currently empty." });
        return;
      }

      const headers = ["ID", "Name", "Email", "Phone", "Program", "Intake", "Country", "Branch", "Status", "POF Required", "POF Current", "POF Status"];
      const csvContent = [
        headers.join(","),
        ...students.map(s => [
          s.id,
          `"${s.name}"`,
          s.email,
          s.phone,
          `"${s.program}"`,
          `"${s.intake}"`,
          s.country,
          s.branch || "Head Office",
          s.status,
          s.pofRequired || 0,
          s.pofCurrent || 0,
          s.pofStatus || 'Pending'
        ].join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bsihub-registry-export-${format(new Date(), 'yyyy-MM-dd')}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "Excel Manifest Generated",
        description: "Student registry has been exported to CSV format.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Export Failure",
        description: "The data transmission was interrupted.",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Agency Control Center</h1>
          <p className="text-muted-foreground text-sm font-medium">Manage organization profile, partner schools, and security nodes.</p>
        </div>
        {isSuperAdmin && (
          <div className="flex items-center gap-3 p-1 bg-slate-100 rounded-xl border w-fit">
            <div className="flex items-center gap-2 px-3">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] font-black uppercase text-slate-500">Simulate Role</span>
            </div>
            <Select 
              value={viewAs || profile?.role} 
              onValueChange={(val) => setViewAs(val === profile?.role ? null : val as any)}
            >
              <SelectTrigger className="h-8 w-32 text-[10px] font-black uppercase border-none bg-white shadow-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="superadmin">SuperAdmin</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="counselor">Counselor</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="student">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-8 overflow-x-auto scrollbar-hide">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Agency Profile</TabsTrigger>
          <TabsTrigger value="institutes" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Partner Schools</TabsTrigger>
          <TabsTrigger value="branches" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Branch Governance</TabsTrigger>
          <TabsTrigger value="broadcast" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Agency Broadcast</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest flex items-center gap-2 whitespace-nowrap">
            Personnel Command
            {(staff.some(u => !u.isActive) || staff.some(u => u.emergencyAccessRequested)) && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
          </TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Data & Migration</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-md">
                <Building2 className="w-5 h-5 text-primary" />
                Organization Dossier
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest">Agency Name</Label>
                  <Input defaultValue="Basechan International CRM" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest">Contact Email</Label>
                  <Input defaultValue="admin@bsihub.com" className="h-11" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="broadcast" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 border-none shadow-sm h-fit">
              <CardHeader className="bg-slate-50/50 rounded-t-lg border-b">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-primary" />
                  Issue Notice
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase">Headline</Label>
                  <Input placeholder="System Maintenance..." value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase">Notice Content</Label>
                  <Textarea placeholder="Details of the transmission..." className="h-32" value={noticeContent} onChange={(e) => setNoticeContent(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase">Tier</Label>
                    <Select value={noticeType} onValueChange={(val: any) => setNoticeType(val)}>
                      <SelectTrigger className="text-[10px] font-bold uppercase"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="info" className="text-[10px] font-bold uppercase">Info</SelectItem>
                        <SelectItem value="warning" className="text-[10px] font-bold uppercase">Warning</SelectItem>
                        <SelectItem value="critical" className="text-[10px] font-bold uppercase text-red-600">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase">Target</Label>
                    <Select value={noticeTarget} onValueChange={(val: any) => setNoticeTarget(val)}>
                      <SelectTrigger className="text-[10px] font-bold uppercase"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-[10px] font-bold uppercase">Everyone</SelectItem>
                        <SelectItem value="staff" className="text-[10px] font-bold uppercase">Staff Only</SelectItem>
                        <SelectItem value="student" className="text-[10px] font-bold uppercase">Students Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full h-12 font-black uppercase text-[10px] tracking-widest mt-4" onClick={handleAddNotice} disabled={loading}>
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Authorize Broadcast"}
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm">
              <CardHeader className="bg-slate-50/50 rounded-t-lg border-b">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <Bell className="w-4 h-4 text-primary" />
                  Active Transmissions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {notices.map(notice => (
                    <div key={notice.id} className="p-4 border rounded-xl bg-white flex items-center justify-between group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-2 h-8 rounded-full",
                          notice.type === 'critical' ? 'bg-red-500' : notice.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                        )} />
                        <div>
                          <p className="text-sm font-black text-slate-900">{notice.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-[7px] uppercase font-black border-slate-200">{notice.target}</Badge>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{format(notice.createdAt, 'MMM d, h:mm a')}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteNotice(notice.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {notices.length === 0 && (
                    <div className="py-20 text-center border-2 border-dashed rounded-2xl">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No active broadcasts in history.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="branches" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-md">
                <Map className="w-5 h-5 text-primary" />
                Regional Hub Registry
              </CardTitle>
              <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Define authorized agency branch locations.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-2xl bg-slate-50/50">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Branch Name</Label>
                  <Input placeholder="Lagos Mainland" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Region / City</Label>
                  <Input placeholder="Nigeria" value={newBranchLoc} onChange={(e) => setNewBranchLoc(e.target.value)} />
                </div>
                <div className="flex items-end">
                  <Button className="w-full gap-2 font-black uppercase text-[10px] tracking-widest h-10 shadow-md" onClick={handleAddBranch} disabled={loading}>
                    <Plus className="w-4 h-4" /> Initialize Node
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {branches.map(branch => (
                  <div key={branch.id} className="p-4 border rounded-xl bg-white flex items-center justify-between group hover:border-primary/30 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{branch.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{branch.location}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => handleDeleteBranch(branch.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="institutes" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-md">
                  <Library className="w-5 h-5 text-primary" />
                  Authorized School Registry
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Direct pull from authorized Firestore 'schools' collection.</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 text-[10px] font-black uppercase tracking-widest h-10 px-4 border-primary/20 text-primary hover:bg-primary/5 shadow-sm w-full sm:w-auto"
                onClick={handleSyncDatabase}
                disabled={loading}
              >
                <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
                Sync Registry
              </Button>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-2xl bg-slate-50/50">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">School Name</Label>
                  <Input 
                    placeholder="University of York" 
                    value={newInstName}
                    onChange={(e) => setNewInstName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Location / Country</Label>
                  <Input 
                    placeholder="UK" 
                    value={newInstLoc}
                    onChange={(e) => setNewInstLoc(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button className="w-full gap-2 font-black uppercase text-[10px] tracking-widest h-10 shadow-md" onClick={handleAddInstitute}>
                    <Plus className="w-4 h-4" />
                    Register School
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {institutes.map(inst => (
                  <Card key={inst.id} className="border-slate-200 hover:border-primary/30 transition-colors shadow-sm overflow-hidden flex flex-col">
                    <CardHeader className="p-4 pb-2 border-b bg-slate-50/30">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-sm font-black text-slate-900">{inst.name}</CardTitle>
                          <div className="flex items-center gap-1.5 mt-1 text-slate-500">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="text-[10px] font-bold uppercase tracking-tight">{inst.country}</span>
                            <Badge variant="outline" className="text-[8px] ml-2 font-black uppercase tracking-tighter border-slate-200">{inst.intakeStatus}</Badge>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/5" onClick={() => deleteInstitute(inst.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4 flex-1">
                      <div className="flex gap-2">
                        <Input 
                          placeholder="Programme name..." 
                          className="h-8 text-[10px] uppercase font-bold"
                          value={newCourse}
                          onChange={(e) => setNewCourse(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddCourse(inst.id)}
                        />
                        <Button size="sm" className="h-8 px-3" onClick={() => handleAddCourse(inst.id)}>
                          <Plus className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      
                      <Collapsible className="w-full">
                        <CollapsibleTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full justify-between h-8 text-[9px] font-black uppercase tracking-[0.2em] border-slate-100 hover:bg-slate-50 group"
                          >
                            <span>Dossier Programmes ({(inst.programmes || []).length})</span>
                            <ChevronDown className="w-3 h-3 text-slate-400 group-data-[state=open]:rotate-180 transition-transform" />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-2 mt-3 animate-in fade-in slide-in-from-top-1">
                          {(inst.programmes || []).map((prog, idx) => (
                            <div key={`${prog.name}-${idx}`} className="p-3 bg-white rounded-lg border border-slate-100 flex flex-col gap-1 relative group hover:border-primary/20 transition-all shadow-sm">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black uppercase text-slate-900">{prog.name}</span>
                                <button onClick={() => handleRemoveCourse(inst.id, prog.name)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded">
                                  <XCircle className="w-3 h-3 text-destructive" />
                                </button>
                              </div>
                              <p className="text-[9px] font-bold text-slate-500 line-clamp-3 uppercase tracking-tight leading-relaxed">
                                Entry: {prog.requirement}
                              </p>
                              <div className="flex justify-between items-center mt-1 pt-1 border-t border-slate-50">
                                <span className="text-[9px] font-black text-primary uppercase">{prog.tuition}</span>
                                <Badge className="text-[7px] h-4 font-black uppercase tracking-tighter px-1">{prog.status}</Badge>
                              </div>
                            </div>
                          ))}
                        </CollapsibleContent>
                      </Collapsible>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-md">
                  <Shield className="w-5 h-5 text-primary" />
                  Personnel Command & Authorization
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Approve signups, assign roles, and manage system bypasses.</CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <Button 
                  size="sm" 
                  className="gap-2 text-[10px] font-black uppercase tracking-widest h-9 px-4 shadow-md bg-primary hover:bg-primary/90 w-full sm:w-auto"
                  onClick={() => setIsAddStaffOpen(true)}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Register Personnel
                </Button>
                <Badge variant="outline" className="gap-2 px-3 py-1 bg-white border-slate-200 w-full sm:w-auto justify-center">
                  <ShieldAlert className="w-3 h-3 text-amber-500" />
                  <span className="text-[9px] font-black uppercase">
                    {staff.filter(u => !u.isActive || u.emergencyAccessRequested).length} Alerts
                  </span>
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {staff.map((user) => (
                  <div key={user.id} className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-2xl transition-all shadow-sm group/row gap-4",
                    user.isActive ? "bg-white" : "bg-amber-50/30 border-amber-100"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs uppercase shadow-sm border shrink-0",
                        user.isActive ? "bg-primary/10 text-primary border-primary/10" : "bg-amber-100 text-amber-700 border-amber-200"
                      )}>
                        {user.name?.slice(0, 2) || 'ST'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                          {!user.isActive && (
                            <Badge variant="secondary" className="bg-amber-500 text-white text-[7px] h-4 font-black uppercase animate-pulse border-none">Pending Approval</Badge>
                          )}
                          {user.emergencyAccessRequested && (
                            <Badge variant="destructive" className="text-[7px] h-4 font-black uppercase border-none">Access Request</Badge>
                          )}
                          {user.emergencyAccessGranted && (
                            <Badge variant="outline" className="bg-green-100 text-green-700 border-none text-[7px] h-4 font-black uppercase">Bypass Active</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-muted-foreground truncate">{user.email}</span>
                          <span className="text-slate-300">•</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">@{user.username}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      {user.emergencyAccessRequested && (
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          className="h-9 gap-2 text-[9px] font-black uppercase bg-amber-500 text-white hover:bg-amber-600 w-full sm:w-auto"
                          onClick={() => handleGrantEmergencyAccess(user.uid)}
                        >
                          <Key className="w-3 h-3" />
                          Authorize Bypass
                        </Button>
                      )}
                      
                      {isSuperAdmin && (
                        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover/row:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-9 w-9 text-slate-400 hover:text-primary transition-colors"
                            onClick={() => handleEditStaff(user)}
                          >
                            <UserCog className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-9 w-9 text-slate-400 hover:text-destructive transition-colors"
                            onClick={() => handleDeleteStaff(user.uid)}
                            disabled={user.uid === profile?.uid}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                      
                      {isSuperAdmin && user.uid !== profile?.uid && (
                        <div className="flex gap-4 w-full sm:w-auto">
                          <div className="flex flex-col gap-1 flex-1 sm:flex-none">
                            <Label className="text-[8px] font-black uppercase tracking-widest text-slate-400">Role</Label>
                            <Select 
                              onValueChange={(val) => handleUpdateRole(user.uid, val)} 
                              value={user.role}
                              disabled={loading}
                            >
                              <SelectTrigger className="h-9 w-full sm:w-28 text-[10px] font-black uppercase bg-slate-50 border-slate-200">
                                <SelectValue placeholder="Role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="counselor">Counselor</SelectItem>
                                <SelectItem value="finance">Finance</SelectItem>
                                <SelectItem value="staff">Staff</SelectItem>
                                <SelectItem value="student">Student</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="flex flex-col gap-1 flex-1 sm:flex-none">
                            <Label className="text-[8px] font-black uppercase tracking-widest text-slate-400">Status</Label>
                            <Select 
                              onValueChange={(val) => handleUpdateStatus(user.uid, val)} 
                              value={user.isActive ? 'active' : 'inactive'}
                              disabled={loading}
                            >
                              <SelectTrigger className={cn(
                                "h-9 w-full sm:w-32 text-[10px] font-black uppercase border-none transition-all",
                                user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                              )}>
                                <div className="flex items-center gap-2">
                                  {user.isActive ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                                  <SelectValue placeholder="Status" />
                                </div>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active" className="text-green-600 font-bold">Authorized</SelectItem>
                                <SelectItem value="inactive" className="text-red-600 font-bold">Deactivated</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-8 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-none shadow-sm">
              <CardHeader className="bg-slate-50/50 rounded-t-lg border-b">
                <div className="flex items-center gap-3">
                  <Download className="w-5 h-5 text-primary" />
                  <CardTitle className="text-md font-black uppercase tracking-widest">Data Custody & Export</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="p-6 border rounded-2xl bg-primary/5 border-primary/10 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <FileSpreadsheet className="w-5 h-5 text-primary" />
                    <h4 className="text-sm font-black text-primary uppercase tracking-wide">Excel Registry Export</h4>
                  </div>
                  <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                    Generate a high-fidelity CSV manifest containing all student dossiers, interaction history, and financial status.
                  </p>
                  <Button className="bg-primary font-black uppercase text-[10px] tracking-widest px-8 shadow-lg w-full sm:w-auto" onClick={handleExportCSV}>
                    Initialize CSV Export
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader className="bg-slate-50/50 rounded-t-lg border-b">
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-primary" />
                  <CardTitle className="text-md font-black uppercase tracking-widest">System Audit Log</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {systemLogs.map((log) => (
                    <div key={log.id} className="flex gap-3 items-start p-3 rounded-xl bg-slate-50 border border-slate-100 shadow-sm">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 bg-primary`} />
                      <div className="flex-1">
                        <p className="text-[11px] font-bold text-slate-900 leading-tight">{log.action}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 font-medium uppercase">{log.performedBy} • {log.createdAt?.toDate ? format(log.createdAt.toDate(), 'MMM d, h:mm a') : 'Recently'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <CSVImportWizard />
        </TabsContent>
      </Tabs>

      <EditStaffDialog 
        user={selectedStaff} 
        open={isEditStaffOpen} 
        onOpenChange={setIsEditStaffOpen} 
        onRefresh={fetchStaff}
      />

      <AddStaffDialog
        open={isAddStaffOpen}
        onOpenChange={setIsAddStaffOpen}
        onRefresh={fetchStaff}
      />
    </div>
  );
}