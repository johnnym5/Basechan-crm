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
  Save,
  Plus,
  Settings2,
  Trash2,
  GripVertical,
  History,
  CheckCircle2,
  XCircle,
  FileSpreadsheet
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dbOps } from "@/lib/db";
import { collection, query, getDocs, orderBy, limit, doc, updateDoc, Timestamp } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { logSystemAction } from "@/lib/logger";

export default function SettingsPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const { isSuperAdmin, profile } = useAuth();
  const [staff, setStaff] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [pipelineStages] = useState([
    { id: '1', name: 'Lead', color: 'bg-slate-400' },
    { id: '2', name: 'Contacted', color: 'bg-blue-500' },
    { id: '3', name: 'Applied', color: 'bg-amber-500' },
    { id: '4', name: 'Reviewing', color: 'bg-orange-500' },
    { id: '5', name: 'Accepted', color: 'bg-green-500' },
    { id: '6', name: 'Enrolled', color: 'bg-purple-500' },
  ]);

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

  const handleUpdateRole = async (uid: string, currentRole: string) => {
    if (!isSuperAdmin) return;
    setLoading(true);
    const newRole = currentRole === 'admin' ? 'counselor' : 'admin';
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { role: newRole, updatedAt: Timestamp.now() });
      await logSystemAction(
        "Security Token Update", 
        `Role for user ${uid} changed to ${newRole}`, 
        profile?.name || "SuperAdmin"
      );
      toast({ title: "Authorization Updated", description: "Personnel role has been synchronized." });
      fetchStaff();
    } catch (error) {
      toast({ variant: "destructive", title: "Update Failed", description: "Security constraints blocked the operation." });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (uid: string, currentStatus: boolean) => {
    if (!isSuperAdmin) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { isActive: !currentStatus, updatedAt: Timestamp.now() });
      await logSystemAction(
        "Access Protocol Toggle", 
        `User ${uid} status changed to ${!currentStatus ? 'Active' : 'Inactive'}`, 
        profile?.name || "SuperAdmin"
      );
      toast({ title: "Status Synchronized", description: "Personnel access has been updated." });
      fetchStaff();
    } catch (error) {
      toast({ variant: "destructive", title: "Toggle Failed", description: "Operational bypass unsuccessful." });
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
          <p className="text-muted-foreground text-sm font-medium">Manage organization profile, pipeline architecture, and security nodes.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button className="gap-2 bg-primary">
            <Save className="w-4 h-4" />
            Global Save
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-8">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Agency Profile</TabsTrigger>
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
                {pipelineStages.map((stage, idx) => (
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
                          <Badge variant="outline" className="text-[9px] font-black uppercase tracking-tighter bg-white">{user.role}</Badge>
                          <span className="text-[10px] text-muted-foreground">{user.email}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isSuperAdmin && user.uid !== profile?.uid && (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-[9px] uppercase font-black h-7"
                            onClick={() => handleUpdateRole(user.uid, user.role)}
                            disabled={loading}
                          >
                            Cycle Role
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className={user.isActive ? "text-red-500" : "text-green-500"}
                            onClick={() => handleToggleActive(user.uid, user.isActive)}
                            disabled={loading}
                          >
                            {user.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                          </Button>
                        </>
                      )}
                      <Badge className={`border-none text-[9px] uppercase font-black ${
                        user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {user.isActive ? 'Authorized' : 'Deactivated'}
                      </Badge>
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
