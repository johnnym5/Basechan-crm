
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Building2, 
  Shield, 
  Kanban, 
  Download, 
  Plus,
  Trash2,
  GripVertical,
  History,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  MapPin,
  Library,
  Zap,
  RefreshCw,
  Search
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dbOps } from "@/lib/db";
import { collection, query, getDocs, orderBy, limit, doc, updateDoc, Timestamp } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { logSystemAction } from "@/lib/logger";
import { useInstitutes } from "@/hooks/useInstitutes";
import { cn } from "@/lib/utils";
import { scanInstitutes } from "@/ai/flows/scan-institutes-flow";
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
  const { isSuperAdmin, profile } = useAuth();
  const { institutes, addInstitute, deleteInstitute, updateInstitute, refresh: refreshInstitutes } = useInstitutes();
  
  const [staff, setStaff] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  
  const [newInstName, setNewInstName] = useState("");
  const [newInstLoc, setNewInstLoc] = useState("");
  const [newCourse, setNewCourse] = useState("");

  const fetchStaff = async () => {
    try {
      const q = query(collection(db, "users"), limit(20));
      const snap = await getDocs(q);
      const users = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStaff(users);
    } catch (e) {
      console.error("Failed to fetch staff:", e);
    }
  };

  const fetchLogs = async () => {
    try {
      const q = query(collection(db, "system_logs"), orderBy("createdAt", "desc"), limit(10));
      const snap = await getDocs(q);
      const logs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSystemLogs(logs);
    } catch (e) {
      // Fallback
    }
  };

  useEffect(() => {
    fetchStaff();
    fetchLogs();
  }, [db]);

  const handleAddInstitute = async () => {
    if (!newInstName.trim()) return;
    await addInstitute({
      name: newInstName,
      location: newInstLoc,
      courses: []
    });
    setNewInstName("");
    setNewInstLoc("");
    toast({ title: "Institute Registered", description: `${newInstName} added to registry.` });
  };

  const handleScanAndImport = async () => {
    setIsScanning(true);
    toast({
      title: "Intelligence Protocol Initiated",
      description: "Scanning international databases for partner institutes...",
    });

    try {
      const result = await scanInstitutes({});
      
      let importCount = 0;
      for (const inst of result.institutes) {
        // Check if already exists by name to avoid duplicates
        const exists = institutes.find(existing => existing.name.toLowerCase() === inst.name.toLowerCase());
        if (!exists) {
          await addInstitute({
            name: inst.name,
            location: inst.location,
            courses: inst.courses,
            requirements: inst.requirements,
            priceRange: inst.priceRange
          });
          importCount++;
        }
      }

      toast({
        title: "Intelligence Import Complete",
        description: `Successfully ingested ${importCount} new partner dossiers into the registry.`,
      });
      await refreshInstitutes();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Scan Interrupted",
        description: "Intelligence stream lost. Please re-authenticate and retry.",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleAddCourse = async (instId: string) => {
    if (!newCourse.trim()) return;
    const inst = institutes.find(i => i.id === instId);
    if (!inst) return;
    
    const updatedCourses = [...(inst.courses || []), newCourse.trim()];
    await updateInstitute(instId, { courses: updatedCourses });
    setNewCourse("");
    toast({ title: "Course Added", description: "Standardized course added to institute profile." });
  };

  const handleRemoveCourse = async (instId: string, courseName: string) => {
    const inst = institutes.find(i => i.id === instId);
    if (!inst) return;
    
    const updatedCourses = inst.courses.filter(c => c !== courseName);
    await updateInstitute(instId, { courses: updatedCourses });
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

  const handleExportCSV = async () => {
    try {
      const students = await dbOps.getAll<any>("students");
      if (students.length === 0) {
        toast({ title: "Export Aborted", description: "Registry is currently empty." });
        return;
      }

      const headers = ["ID", "Name", "Email", "Phone", "Program", "Intake", "Country", "Status", "POF Required", "POF Current", "POF Status"];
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Agency Control Center</h1>
          <p className="text-muted-foreground text-sm font-medium">Manage organization profile, partner institutes, and security nodes.</p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-8">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Agency Profile</TabsTrigger>
          <TabsTrigger value="institutes" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Partner Institutes</TabsTrigger>
          <TabsTrigger value="pipeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Pipeline Config</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Personnel Command</TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Data & Logs</TabsTrigger>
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

        <TabsContent value="institutes" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-md">
                  <Library className="w-5 h-5 text-primary" />
                  Institutional Registry
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Manage partner universities and standardized course catalogs.</CardDescription>
              </div>
              <Button 
                variant="outline" 
                className="gap-2 border-primary text-primary hover:bg-primary hover:text-white font-black uppercase text-[10px] tracking-widest h-10 px-6 transition-all"
                onClick={handleScanAndImport}
                disabled={isScanning}
              >
                {isScanning ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4 fill-current" />
                )}
                {isScanning ? "Scanning Intelligence..." : "Intelligence Scan & Import"}
              </Button>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-2xl bg-slate-50/50">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Institute Name</Label>
                  <Input 
                    placeholder="University of Greenwich" 
                    value={newInstName}
                    onChange={(e) => setNewInstName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Location</Label>
                  <Input 
                    placeholder="London, UK" 
                    value={newInstLoc}
                    onChange={(e) => setNewInstLoc(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button className="w-full gap-2 font-black uppercase text-[10px] tracking-widest" onClick={handleAddInstitute}>
                    <Plus className="w-4 h-4" />
                    Add Institute
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {institutes.map(inst => (
                  <Card key={inst.id} className="border-slate-200 hover:border-primary/30 transition-colors">
                    <CardHeader className="p-4 pb-2 border-b bg-slate-50/30">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-sm font-black text-slate-900">{inst.name}</CardTitle>
                          <div className="flex items-center gap-1.5 mt-1 text-slate-500">
                            <MapPin className="w-3 h-3" />
                            <span className="text-[10px] font-bold uppercase tracking-tight">{inst.location}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteInstitute(inst.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                      {inst.requirements && (
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                          <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Entry Requirements</p>
                          <p className="text-[11px] font-medium text-slate-600 italic leading-relaxed">"{inst.requirements}"</p>
                        </div>
                      )}
                      
                      {inst.priceRange && (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-white text-[9px] font-black uppercase border-primary/20 text-primary">
                            Fees: {inst.priceRange}
                          </Badge>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Input 
                          placeholder="Add standardized course..." 
                          className="h-8 text-xs"
                          value={newCourse}
                          onChange={(e) => setNewCourse(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddCourse(inst.id)}
                        />
                        <Button size="sm" className="h-8 px-3" onClick={() => handleAddCourse(inst.id)}>
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(inst.courses || []).map(course => (
                          <Badge key={course} variant="secondary" className="gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase bg-white border border-slate-100">
                            {course}
                            <button onClick={() => handleRemoveCourse(inst.id, course)}>
                              <XCircle className="w-3 h-3 text-slate-400 hover:text-destructive" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-md">
                  <Kanban className="w-5 h-5 text-primary" />
                  Admissions Funnel Architecture
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Customize the stages of your recruitment lifecycle.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {[
                  { id: '1', name: 'Lead', color: 'bg-slate-400' },
                  { id: '2', name: 'Contacted', color: 'bg-blue-500' },
                  { id: '3', name: 'Applied', color: 'bg-amber-500' },
                  { id: '4', name: 'Reviewing', color: 'bg-orange-500' },
                  { id: '5', name: 'Accepted', color: 'bg-green-500' },
                  { id: '6', name: 'Enrolled', color: 'bg-purple-500' },
                ].map((stage, idx) => (
                  <div key={stage.id} className="flex items-center justify-between p-4 border rounded-2xl bg-white group hover:border-primary/30 transition-all">
                    <div className="flex items-center gap-4">
                      <GripVertical className="w-4 h-4 text-slate-300 cursor-grab" />
                      <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{stage.name}</p>
                        <p className="text-[9px] uppercase font-black text-slate-400 tracking-tighter">Position: {idx + 1}</p>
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
            <CardHeader className="bg-slate-50/50 rounded-t-lg flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-md">
                  <Shield className="w-5 h-5 text-primary" />
                  Staff Authorization Terminal
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Manage agency personnel and security tokens.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {staff.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-2xl bg-white hover:bg-slate-50 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase">
                        {user.name?.slice(0, 2) || 'ST'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{user.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-muted-foreground">{user.email}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {isSuperAdmin && user.uid !== profile?.uid && (
                        <>
                          <div className="flex flex-col gap-1">
                            <Label className="text-[8px] font-black uppercase tracking-widest text-slate-400">Security Role</Label>
                            <Select 
                              onValueChange={(val) => handleUpdateRole(user.uid, val)} 
                              value={user.role}
                              disabled={loading}
                            >
                              <SelectTrigger className="h-9 w-28 text-[10px] font-black uppercase bg-slate-50 border-slate-200">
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
                          
                          <div className="flex flex-col gap-1">
                            <Label className="text-[8px] font-black uppercase tracking-widest text-slate-400">Access Status</Label>
                            <Select 
                              onValueChange={(val) => handleUpdateStatus(user.uid, val)} 
                              value={user.isActive ? 'active' : 'inactive'}
                              disabled={loading}
                            >
                              <SelectTrigger className={cn(
                                "h-9 w-32 text-[10px] font-black uppercase border-none",
                                user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                              )}>
                                <SelectValue placeholder="Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Authorized</SelectItem>
                                <SelectItem value="inactive">Deactivated</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </>
                      )}
                      {!isSuperAdmin && (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[9px] font-black uppercase bg-white">{user.role}</Badge>
                          <Badge className={cn("border-none text-[9px] uppercase font-black", user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                            {user.isActive ? 'Authorized' : 'Deactivated'}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-none shadow-sm">
              <CardHeader className="bg-slate-50/50 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-md">
                  <Download className="w-5 h-5 text-primary" />
                  Data Custody & Export
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="p-6 border rounded-2xl bg-primary/5 border-primary/10">
                  <div className="flex items-center gap-3 mb-2">
                    <FileSpreadsheet className="w-5 h-5 text-primary" />
                    <h4 className="text-sm font-black text-primary uppercase tracking-wide">Excel Registry Export</h4>
                  </div>
                  <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                    Generate a high-fidelity CSV manifest containing all student dossiers, interaction history, and financial status.
                  </p>
                  <Button className="bg-primary font-black uppercase text-[10px] tracking-widest px-8" onClick={handleExportCSV}>
                    Initialize CSV Export
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader className="bg-slate-50/50 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-md">
                  <History className="w-5 h-5 text-primary" />
                  System Audit Log
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {systemLogs.map((log) => (
                    <div key={log.id} className="flex gap-3 items-start p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 bg-primary`} />
                      <div className="flex-1">
                        <p className="text-[11px] font-bold text-slate-900 leading-tight">{log.action}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{log.performedBy} • {log.createdAt?.toDate ? format(log.createdAt.toDate(), 'MMM d, h:mm a') : 'Recently'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
