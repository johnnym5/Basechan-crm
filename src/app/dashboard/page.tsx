
"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  Timestamp, 
  addDoc, 
  where, 
  deleteDoc,
  getDocs
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus, StaffProfile } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, 
  LayoutDashboard, 
  Search,
  CheckCircle2,
  Wallet,
  Plus,
  MoreVertical,
  Settings,
  LogOut,
  BarChart3,
  Bell,
  Zap,
  Mail,
  MapPin,
  ShieldCheck,
  UserCog,
  Trash2,
  Globe,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn } from "@/lib/utils";
import { signOut } from "firebase/auth";

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin } = useAuth();
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddPOFOpen, setIsAddPOFOpen] = useState(false);

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background-light dark:bg-background-dark font-display max-w-md mx-auto border-x border-slate-200 dark:border-slate-800 shadow-2xl">
      <header className="flex items-center justify-between bg-white dark:bg-slate-custom px-4 py-3 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="text-primary flex items-center justify-center p-2 rounded-lg bg-primary/10">
            {activeTab === 'overview' && <LayoutDashboard className="w-6 h-6" />}
            {activeTab === 'students' && <Users className="w-6 h-6" />}
            {activeTab === 'pof' && <Wallet className="w-6 h-6" />}
            {activeTab === 'reports' && <BarChart3 className="w-6 h-6" />}
            {activeTab === 'admin' && <ShieldCheck className="w-6 h-6" />}
            {activeTab === 'settings' && <Settings className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {activeTab === 'overview' ? 'Basechan' : activeTab === 'pof' ? 'POF Manager' : activeTab === 'reports' ? 'Analytics' : activeTab.toUpperCase()}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">International Agency</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {activeTab === 'students' && (
            <Button onClick={() => setIsAddStudentOpen(true)} size="sm" className="h-9 gap-1 bg-primary hover:bg-primary/90 text-white rounded-lg px-3">
              <Plus className="w-4 h-4" /> Add
            </Button>
          )}
          {activeTab === 'pof' && (
            <Button onClick={() => setIsAddPOFOpen(true)} size="sm" className="h-9 gap-1 bg-primary hover:bg-primary/90 text-white rounded-lg px-3">
              <Plus className="w-4 h-4" /> Add
            </Button>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border-2 border-white shadow-sm hover:scale-105 transition-transform">
                {profile?.name?.charAt(0) || 'U'}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setActiveTab('settings')}>
                <Settings className="w-4 h-4 mr-2" /> Settings
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem onClick={() => setActiveTab('admin')}>
                  <ShieldCheck className="w-4 h-4 mr-2" /> Admin Center
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-500" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24">
        {activeTab === "overview" && <OverviewView />}
        {activeTab === "students" && <StudentsView isAddOpen={isAddStudentOpen} setIsAddOpen={setIsAddStudentOpen} />}
        {activeTab === "pof" && <POFView isAddOpen={isAddPOFOpen} setIsAddOpen={setIsAddPOFOpen} />}
        {activeTab === "reports" && <AnalyticsView />}
        {activeTab === "admin" && isAdmin && <AdminCenterView />}
        {activeTab === "settings" && <SettingsView handleLogout={handleLogout} />}
      </main>

      <nav className="flex border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-custom/95 backdrop-blur-md px-4 pb-8 pt-3 fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto">
        <button onClick={() => setActiveTab("overview")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "overview" ? "text-primary scale-105" : "text-slate-400")}>
          <LayoutDashboard className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Home</p>
        </button>
        <button onClick={() => setActiveTab("students")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "students" ? "text-primary scale-105" : "text-slate-400")}>
          <Users className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">CRM</p>
        </button>
        <button onClick={() => setActiveTab("pof")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "pof" ? "text-primary scale-105" : "text-slate-400")}>
          <Wallet className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">POF</p>
        </button>
        <button onClick={() => setActiveTab("reports")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "reports" ? "text-primary scale-105" : "text-slate-400")}>
          <BarChart3 className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Reports</p>
        </button>
        <button onClick={() => setActiveTab("settings")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "settings" ? "text-primary scale-105" : "text-slate-400")}>
          <Settings className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Profile</p>
        </button>
      </nav>
    </div>
  );
}

function OverviewView() {
  const { isAdmin, profile } = useAuth();
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    visaApproved: 0,
    destinations: 0
  });

  useEffect(() => {
    const q = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
        
    return onSnapshot(q, (snapshot) => {
      const students = snapshot.docs.map(d => d.data());
      const uniqueCountries = new Set(students.map(s => s.country)).size;
      setMetrics({
        totalStudents: students.length,
        visaApproved: students.filter(s => s.status === 'Visa' || s.status === 'Travelled').length,
        destinations: uniqueCountries
      });
    });
  }, [isAdmin, profile]);

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500">
      <section className="flex items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <Users className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight uppercase tracking-tight">{profile?.name || 'Staff User'}</h2>
          <p className="text-xs text-slate-500 font-bold tracking-widest uppercase">Basechan International</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Active</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-5 h-5" />} color="bg-primary text-white" />
        <MetricCard title="Visa Ready" value={metrics.visaApproved} icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} color="bg-white text-slate-900" />
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Live Feed</h3>
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <CardContent className="p-0">
             <div className="p-4 flex items-center gap-4 border-b border-slate-50 dark:border-slate-800">
              <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg text-primary">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Database Synced</p>
                <p className="text-[10px] text-slate-500 font-medium tracking-tight">Monitoring {metrics.totalStudents} application paths.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StudentsView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile, isAdmin } = useAuth();
  const [newStudent, setNewStudent] = useState({ name: "", email: "", country: "", status: "Prospect" as StudentStatus });

  useEffect(() => {
    // To avoid composite index errors on compound queries, we query without ordering 
    // and sort client-side for non-admin users.
    const q = isAdmin 
      ? query(collection(db, "students"), orderBy("lastContacted", "desc"))
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    return onSnapshot(q, (snapshot) => {
      let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[];
      
      // Client-side sort if Firestore index isn't available
      if (!isAdmin) {
        data.sort((a, b) => b.lastContacted.toMillis() - a.lastContacted.toMillis());
      }
      
      setStudents(data);
    });
  }, [isAdmin, profile]);

  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.email) return;
    await addDoc(collection(db, "students"), {
      ...newStudent,
      lastContacted: Timestamp.now(),
      counselorId: profile?.uid || "anonymous",
      counselorName: profile?.name || "Staff"
    });
    setIsAddOpen(false);
    setNewStudent({ name: "", email: "", country: "", status: "Prospect" });
    toast({ title: "Record Created" });
  };

  const handleUpdateStatus = async (id: string, newStatus: StudentStatus) => {
    await updateDoc(doc(db, "students", id), {
      status: newStatus,
      lastContacted: Timestamp.now()
    });
    toast({ title: "Status Updated" });
  };

  const handleDeleteStudent = async (id: string) => {
    if (!isAdmin) return;
    await deleteDoc(doc(db, "students", id));
    toast({ title: "Record Deleted" });
  };

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 space-y-4 animate-in slide-in-from-bottom-2 duration-500">
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="dark:bg-slate-custom dark:border-slate-800">
          <DialogHeader><DialogTitle>Create Student Profile</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2"><Label>Full Name</Label><Input className="dark:bg-slate-800" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
            <div className="grid gap-2"><Label>Email</Label><Input className="dark:bg-slate-800" type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
            <div className="grid gap-2"><Label>Target Country</Label><Input className="dark:bg-slate-800" value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddStudent} className="w-full bg-primary hover:bg-primary/90">Save Record</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-3 border-b bg-slate-50/50 dark:bg-slate-800/50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search students..." 
              className="pl-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg h-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800">
              <TableRow>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Student</TableHead>
                <TableHead className="text-xs font-bold uppercase text-slate-500 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <TableCell>
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{s.name}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge className={cn("text-[9px] font-bold uppercase tracking-tight py-0 px-1.5", getStatusClass(s.status))}>
                        {s.status}
                      </Badge>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">{s.country}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-400"><MoreVertical className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Prospect')}>Set Prospect</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Applied')}>Set Applied</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Visa')}>Set Visa</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Travelled')}>Set Travelled</DropdownMenuItem>
                        {isAdmin && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-500" onClick={() => handleDeleteStudent(s.id)}>
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="h-32 text-center text-slate-400">No records found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function POFView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [pofRecords, setPofRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdmin, profile } = useAuth();
  const { toast } = useToast();
  const [newPOF, setNewPOF] = useState({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" as POFStatus });

  useEffect(() => {
    const studentsQ = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    const unsubscribeStudents = onSnapshot(studentsQ, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]);
    });

    const pofQ = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    const unsubscribePOF = onSnapshot(pofQ, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPofRecords(records);
    });

    return () => { unsubscribeStudents(); unsubscribePOF(); };
  }, [isAdmin, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || newPOF.requiredAmount <= 0) return;
    await addDoc(collection(db, "pof_records"), { ...newPOF, updatedAt: Timestamp.now() });
    setIsAddOpen(false);
    setNewPOF({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" });
    toast({ title: "Record Tracked" });
  };

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      if (!student) return false;
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesOwnership = isAdmin || student.counselorId === profile?.uid;
      return matchesSearch && matchesOwnership;
    });
  }, [pofRecords, students, searchTerm, isAdmin, profile]);

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="dark:bg-slate-custom dark:border-slate-800">
          <DialogHeader><DialogTitle>Setup POF Tracker</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Student</Label>
              <Select value={newPOF.studentId} onValueChange={(v) => setNewPOF({...newPOF, studentId: v})}>
                <SelectTrigger className="dark:bg-slate-800"><SelectValue placeholder="Select Student" /></SelectTrigger>
                <SelectContent>
                  {students.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2"><Label>Required Amount (₦)</Label><Input type="number" className="dark:bg-slate-800" value={newPOF.requiredAmount} onChange={e => setNewPOF({...newPOF, requiredAmount: Number(e.target.value)})} /></div>
            <div className="grid gap-2"><Label>Current Balance (₦)</Label><Input type="number" className="dark:bg-slate-800" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddPOF} className="w-full bg-primary hover:bg-primary/90">Initialize Tracker</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex w-full items-stretch rounded-xl bg-slate-100 dark:bg-slate-800 h-11 border border-transparent focus-within:border-primary/30 transition-all">
          <div className="text-slate-400 flex items-center justify-center pl-4">
            <Search className="w-5 h-5" />
          </div>
          <input 
            className="w-full bg-transparent border-none focus:ring-0 text-sm placeholder:text-slate-400 dark:text-slate-100 px-3" 
            placeholder="Search records..." 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-custom p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all hover:shadow-md">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200">
                    <img 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                      src={`https://picsum.photos/seed/${record.id}/200`} 
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1 text-slate-500 text-[10px] font-bold uppercase">
                      <MapPin className="w-3 h-3" />
                      <span>{student?.country || "INTL"}</span>
                    </div>
                  </div>
                </div>
                <Badge className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full uppercase", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
                  {record.status}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-tight text-slate-400">
                  <span>Target Funding</span>
                  <span className="text-slate-900 dark:text-white">₦{record.currentBalance.toLocaleString()} / ₦{record.requiredAmount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-400 text-[9px] uppercase font-bold">
                    {isAdmin && student ? `Assignee: ${student.counselorName}` : ''}
                  </span>
                  <span className="text-primary text-[10px] font-bold bg-primary/10 px-2 py-0.5 rounded-md">{percent}% COMPLETE</span>
                </div>
              </div>
            </Card>
          );
        })}
        {filteredRecords.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Wallet className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No POF records found.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminCenterView() {
  const [users, setUsers] = useState<StaffProfile[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any);
    });
  }, []);

  const handleUpdateRole = async (uid: string, newRole: 'admin' | 'counselor') => {
    await updateDoc(doc(db, "users", uid), { role: newRole });
    toast({ title: "Role Updated" });
  };

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">Staff Management</h3>
        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary">ADMIN HUB</Badge>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800">
              <TableRow>
                <TableHead className="text-xs font-bold uppercase">Staff</TableHead>
                <TableHead className="text-xs font-bold uppercase text-right">Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.uid} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell>
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{u.name}</div>
                    <div className="text-[10px] text-slate-400 font-medium">{u.email}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="h-8 gap-2 uppercase text-[10px] font-bold">
                          {u.role} <UserCog className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'admin')}>Promote to Admin</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'counselor')}>Set as Counselor</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function AnalyticsView() {
  const { isAdmin, profile } = useAuth();
  const [data, setData] = useState({ total: 0, readiness: 0, globalPOF: 0, distribution: [] as any[] });

  useEffect(() => {
    const q = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    return onSnapshot(q, async (snapshot) => {
      const students = snapshot.docs.map(doc => doc.data() as Student);
      const readyCount = students.filter(s => s.status !== 'Prospect').length;
      
      const countries = students.reduce((acc: any, s) => {
        acc[s.country] = (acc[s.country] || 0) + 1;
        return acc;
      }, {});

      const distribution = Object.entries(countries)
        .sort((a: any, b: any) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count, percent: students.length > 0 ? Math.round((Number(count) / students.length) * 100) : 0 }));

      const pofSnap = await getDocs(collection(db, "pof_records"));
      const pofRecords = pofSnap.docs.map(d => d.data() as POFRecord);
      const totalRequired = pofRecords.reduce((acc, r) => acc + r.requiredAmount, 0);
      const totalCurrent = pofRecords.reduce((acc, r) => acc + r.currentBalance, 0);
      const globalPOF = totalRequired > 0 ? Math.round((totalCurrent / totalRequired) * 100) : 0;

      setData({
        total: students.length,
        readiness: students.length > 0 ? Math.round((readyCount / students.length) * 100) : 0,
        globalPOF: isAdmin ? globalPOF : 0,
        distribution
      });
    });
  }, [isAdmin, profile]);

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{isAdmin ? 'GLOBAL' : 'PERSONAL'} ENROLLMENT</p>
          <BarChart3 className="w-5 h-5 text-primary" />
        </div>
        <div className="flex items-baseline gap-3">
          <p className="text-slate-900 dark:text-slate-100 text-4xl font-extrabold">{data.total}</p>
          <div className="flex items-center text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">Live</div>
        </div>
      </div>

      {isAdmin && (
        <div className="bg-primary p-6 rounded-xl text-white shadow-lg shadow-primary/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-80 text-white">Portfolio Funding Status</h3>
            <Wallet className="w-5 h-5 opacity-80" />
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-extrabold">{data.globalPOF}%</span>
            <span className="text-xs font-bold opacity-60">AGGREGATED</span>
          </div>
          <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
            <div className="bg-white h-full rounded-full transition-all duration-1000" style={{ width: `${data.globalPOF}%` }}></div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 shadow-sm text-center">
        <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold uppercase tracking-tight mb-6">Submission Readiness</h3>
        <div className="relative size-40 mx-auto">
          <svg className="size-full transform -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-100 dark:text-slate-800" />
            <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${data.readiness}, 100`} strokeLinecap="round" className="text-primary transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{data.readiness}%</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Optimal</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold uppercase tracking-tight mb-4">Top Destinations</h3>
        <div className="space-y-4">
          {data.distribution.map((item) => (
            <div key={item.name} className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold uppercase">
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Globe className="w-3 h-3 text-primary" /> {item.name}
                </span>
                <span className="text-slate-400">{item.count} Students ({item.percent}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full" style={{ width: `${item.percent}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsView({ handleLogout }: { handleLogout: () => void }) {
  const { profile, isAdmin } = useAuth();
  const { setActiveTab } = useTab();

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-6 text-center border-b border-slate-100 dark:border-slate-800">
          <div className="h-20 w-20 rounded-full bg-secondary mx-auto flex items-center justify-center text-primary text-3xl font-bold border-4 border-white shadow-lg mb-4">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">{profile?.name}</h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{profile?.role}</p>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
            <Mail className="w-5 h-5 text-slate-400" />
            <div className="text-sm">
              <p className="text-[10px] font-bold uppercase text-slate-400 leading-none">Email Address</p>
              <p className="font-medium">{profile?.email}</p>
            </div>
          </div>
          {isAdmin && (
            <Button 
              variant="outline" 
              onClick={() => setActiveTab('admin')} 
              className="w-full border-primary/20 text-primary hover:bg-primary/5 uppercase font-bold text-[10px] tracking-widest h-10 rounded-lg"
            >
              <ShieldCheck className="w-4 h-4 mr-2" /> Admin Center
            </Button>
          )}
        </div>
      </section>

      <Button 
        variant="destructive" 
        onClick={handleLogout} 
        className="w-full h-12 gap-3 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-red-500/20"
      >
        <LogOut className="w-5 h-5" /> Sign Out
      </Button>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: any) {
  return (
    <div className={cn("p-5 rounded-xl shadow-sm flex flex-col justify-between h-32 transition-all border", color === 'bg-primary text-white' ? "border-transparent" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900")}>
      <div className="flex justify-between items-start">
        <div className={cn("p-2 rounded-lg", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-100 dark:bg-slate-800")}>{icon}</div>
        <Badge variant="outline" className="text-[9px] border-slate-200 dark:border-slate-800 uppercase tracking-tighter">Live</Badge>
      </div>
      <div>
        <div className="text-2xl font-bold leading-none">{value}</div>
        <div className={cn("text-[10px] font-bold uppercase tracking-widest mt-1.5", color === 'bg-primary text-white' ? "text-white/70" : "text-slate-400")}>{title}</div>
      </div>
    </div>
  );
}

function getStatusClass(status: string) {
  switch (status) {
    case 'Travelled': return 'bg-emerald-100 text-emerald-700';
    case 'Visa': return 'bg-emerald-100 text-emerald-700';
    case 'Applied': return 'bg-blue-100 text-blue-700';
    case 'Prospect': return 'bg-amber-100 text-amber-700';
    default: return 'bg-slate-100 text-slate-600';
  }
}
