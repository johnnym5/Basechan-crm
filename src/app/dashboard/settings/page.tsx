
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
  Library,
  RefreshCw,
  ShieldAlert,
  UserCog,
  Key,
  UserPlus,
  Eye,
  Megaphone,
  Bell,
  Download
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

export default function SettingsPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const { isSuperAdmin, isAdmin, profile, viewAs, setViewAs } = useAuth();
  const { institutes, addInstitute, deleteInstitute } = useInstitutes();
  const { notices, addNotice, deleteNotice } = useNotices();
  
  const [staff, setStaff] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [newInstName, setNewInstName] = useState("");
  const [newInstLoc, setNewInstLoc] = useState("");

  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchLoc, setNewBranchLoc] = useState("");

  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeType, setNoticeType] = useState<'info' | 'warning' | 'critical'>("info");
  const [noticeTarget, setNoticeTarget] = useState<'all' | 'staff' | 'student'>("all");

  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  const fetchStaff = async () => {
    try {
      const q = query(collection(db, "users"), limit(100));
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
    } catch (e) { }
  };

  const fetchLogs = async () => {
    try {
      const q = query(collection(db, "system_logs"), orderBy("createdAt", "desc"), limit(20));
      const snap = await getDocs(q);
      setSystemLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (e) { }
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
      await logSystemAction("Data Export", "Student registry exported to XLSX", profile?.name || "Admin");
    } catch (error) {
      toast({ variant: "destructive", title: "Export Failed", description: "Data transmission interrupted." });
    }
  };

  const handleGrantEmergencyAccess = async (uid: string) => {
    setLoading(true);
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { 
        emergencyAccessGranted: true, 
        emergencyAccessRequested: false,
        updatedAt: Timestamp.now() 
      });
      await logSystemAction("Emergency Bypass Authorized", `Bypass granted to ${uid}`, profile?.name || "Admin", 'warning');
      toast({ title: "Bypass Authorized", description: "User can now use recovery node for single entry." });
      fetchStaff();
    } catch (error) {
      toast({ variant: "destructive", title: "Protocol Failed", description: "Access grant interrupted." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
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
            <Select value={viewAs || profile?.role} onValueChange={(val) => setViewAs(val === profile?.role ? null : val as any)}>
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
              <CardTitle className="flex items-center gap-2 text-md font-black uppercase tracking-widest">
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
                  <Textarea placeholder="Transmission details..." className="h-32" value={noticeContent} onChange={(e) => setNoticeContent(e.target.value)} />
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
                        <div className={cn("w-2 h-8 rounded-full", notice.type === 'critical' ? 'bg-red-500' : notice.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500')} />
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
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="branches" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-md font-black uppercase tracking-widest">
                <MapPin className="w-5 h-5 text-primary" />
                Regional Hub Registry
              </CardTitle>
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
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-md font-black uppercase tracking-widest">
                  <Shield className="w-5 h-5 text-primary" />
                  Personnel Command & Authorization
                </CardTitle>
              </div>
              <Button size="sm" className="gap-2 text-[10px] font-black uppercase tracking-widest h-9 px-4 shadow-md" onClick={() => setIsAddStaffOpen(true)}>
                <UserPlus className="w-3.5 h-3.5" /> Register Personnel
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {staff.map((user) => (
                  <div key={user.uid} className={cn("flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-2xl transition-all shadow-sm group/row gap-4", user.isActive ? "bg-white" : "bg-amber-50/30 border-amber-100")}>
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs uppercase border shrink-0", user.isActive ? "bg-primary/10 text-primary border-primary/10" : "bg-amber-100 text-amber-700 border-amber-200")}>
                        {user.name?.slice(0, 2) || 'ST'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                          {!user.isActive && <Badge variant="secondary" className="bg-amber-500 text-white text-[7px] h-4 font-black uppercase animate-pulse">Deactivated</Badge>}
                          {user.emergencyAccessRequested && <Badge variant="destructive" className="text-[7px] h-4 font-black uppercase">Access Request</Badge>}
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate">@{user.username} • {user.role}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      {user.emergencyAccessRequested && (
                        <Button size="sm" variant="secondary" className="h-9 gap-2 text-[9px] font-black uppercase bg-amber-500 text-white" onClick={() => handleGrantEmergencyAccess(user.uid)}>
                          <Key className="w-3 h-3" /> Authorize Bypass
                        </Button>
                      )}
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-primary" onClick={() => { setSelectedStaff(user); setIsEditStaffOpen(true); }}><UserCog className="w-4 h-4" /></Button>
                      </div>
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
                <CardTitle className="text-md font-black uppercase tracking-widest flex items-center gap-3">
                  <FileSpreadsheet className="w-5 h-5 text-primary" /> Data Export Center
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-[10px] text-slate-500 font-bold uppercase leading-relaxed">
                  Generate an authorized XLSX manifest containing all student dossiers, Proof of Funds metrics, and visa milestones.
                </p>
                <Button className="w-full bg-primary font-black uppercase text-[10px] tracking-widest h-12 shadow-lg gap-3" onClick={handleExportXLSX}>
                  <Download className="w-4 h-4" />
                  Generate Excel Manifest
                </Button>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm">
              <CardHeader className="bg-slate-50/50 rounded-t-lg border-b">
                <CardTitle className="text-md font-black uppercase tracking-widest flex items-center gap-3">
                  <History className="w-5 h-5 text-primary" /> Audit Log
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 max-h-[400px] overflow-y-auto">
                <div className="space-y-4">
                  {systemLogs.map((log) => (
                    <div key={log.id} className="flex gap-3 items-start p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-primary" />
                      <div>
                        <p className="text-[11px] font-bold text-slate-900 leading-tight">{log.action}</p>
                        <p className="text-[9px] text-muted-foreground uppercase">{log.performedBy} • {log.createdAt?.toDate ? format(log.createdAt.toDate(), 'MMM d, h:mm a') : 'Now'}</p>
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

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} onRefresh={fetchStaff} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={fetchStaff} />
    </div>
  );
}
