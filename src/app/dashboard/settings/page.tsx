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
  GraduationCap,
  RefreshCw,
  Activity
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
import { dataIngestionService } from "@/services/data-ingestion-service";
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
 */
export default function SettingsPage() {
  const { toast } = useToast();
  const { isSuperAdmin, isAdmin, profile, viewAs, setViewAs } = useAuth();
  const { addNotice, notices, deleteNotice } = useNotices();
  
  const [users, setUsers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [syncLogs, setSyncLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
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
      
      toast({ 
        title: "Sync Protocol Complete", 
        description: `Ingested ${ukCount + caCount + osmCount} total institutional dossiers.` 
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Protocol Fault", description: "One or more nodes failed to synchronize." });
    } finally {
      setIsSyncing(false);
    }
  };

  // Personnel Grouping
  const staffMembers = users.filter(u => ['superadmin', 'admin', 'counselor', 'operations', 'finance', 'staff'].includes(u.role));
  const partnerMembers = users.filter(u => ['agent', 'sub-agent'].includes(u.role));
  const studentMembers = users.filter(u => ['student', 'parent'].includes(u.role));

  if (!isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Authorization Required</div>;

  return (
    <div className="space-y-6 md:space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-foreground uppercase">Settings</h1>
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-widest mt-1">basechan crm Agency Protocols</p>
        </div>
        <Button 
          onClick={handleGlobalSync} 
          disabled={isSyncing}
          className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-6 shadow-xl shadow-primary/20 bg-primary"
        >
          {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
          Trigger Global Sync
        </Button>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 md:mb-8 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest">Agency Info</TabsTrigger>
          <TabsTrigger value="registry" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest">Registry Sync</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest">Accounts</TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[9px] md:text-[10px] tracking-widest">Migration</TabsTrigger>
        </TabsList>

        <TabsContent value="registry" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 border-none shadow-sm h-fit bg-card">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />
                  Sync Protocol
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                  Trigger a manual ingestion sequence from global providers. This node will normalize UK, Canada, and OpenStreetMap data directly into your registry.
                </p>
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  <p className="text-[9px] text-amber-700 font-bold uppercase leading-relaxed">
                    CRITICAL: This protocol merges data. Existing manual edits in your institutional registry will be preserved.
                  </p>
                </div>
                <Button className="w-full h-12 font-black uppercase text-[10px] tracking-widest" onClick={handleGlobalSync} disabled={isSyncing}>
                  {isSyncing ? "Node Transmitting..." : "Initialize Sequence"}
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                  <Activity className="w-4 h-4 text-primary" />
                  Synchronization Logs
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y max-h-[400px] overflow-y-auto">
                  {syncLogs.map(log => (
                    <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-2 h-8 rounded-full",
                          log.status === 'success' ? 'bg-green-500' : 'bg-red-500'
                        )} />
                        <div>
                          <p className="text-xs font-black uppercase text-slate-900">{log.source}</p>
                          <p className="text-[9px] font-bold text-slate-500 uppercase">{log.message}</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-black text-slate-400 uppercase">{formatDateSafe(log.timestamp, 'HH:mm:ss')}</span>
                    </div>
                  ))}
                  {syncLogs.length === 0 && <div className="p-12 text-center text-slate-300 font-black uppercase text-[10px]">No sync history identified.</div>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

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

        <TabsContent value="security" className="mt-0">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="bg-muted/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2 text-sm md:text-md font-black uppercase tracking-widest text-foreground">
                <Shield className="w-5 h-5 text-primary" />
                Accounts Registry
              </CardTitle>
              <Button size="sm" className="w-full lg:w-auto gap-2 text-[10px] font-black uppercase h-9 px-4 shadow-md" onClick={() => setIsAddStaffOpen(true)}>
                <UserPlus className="w-3.5 h-3.5" /> Register Account
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
               <p className="text-[10px] font-bold text-slate-400 uppercase mb-4">Total Accounts Managed: {users.length}</p>
               {/* Simplified List Implementation for Space */}
               <div className="space-y-2">
                 {staffMembers.slice(0, 10).map(u => (
                   <div key={u.id} className="p-3 border rounded-xl flex items-center justify-between bg-slate-50/50">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-black text-[10px]">{(u.fullName || 'US').slice(0, 2).toUpperCase()}</div>
                        <div>
                          <p className="text-xs font-black uppercase">{u.fullName}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase">{u.role} • {u.email}</p>
                        </div>
                     </div>
                   </div>
                 ))}
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="mt-0">
          <DataMigrationHub />
        </TabsContent>
      </Tabs>

      <EditStaffDialog user={selectedStaff} open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen} />
      <AddStaffDialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen} onRefresh={() => {}} />
    </div>
  );
}
