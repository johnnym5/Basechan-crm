
"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot,
  updateDoc,
  doc,
  Timestamp,
  addDoc,
  where,
  deleteDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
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
  Globe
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
import { auth } from "@/lib/firebase";

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin } = useAuth();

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
              {activeTab === 'overview' ? 'Basechan' : activeTab.toUpperCase()}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">International Agency</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary">
            <Bell className="w-5 h-5" />
          </Button>
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border-2 border-white shadow-sm">
            {profile?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24">
        {activeTab === "overview" && <OverviewView />}
        {activeTab === "students" && <StudentsView />}
        {activeTab === "pof" && <POFView />}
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
        {isAdmin && (
          <button onClick={() => setActiveTab("admin")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "admin" ? "text-primary scale-105" : "text-slate-400")}>
            <ShieldCheck className="w-6 h-6" />
            <p className="text-[10px] font-bold uppercase tracking-tighter">Admin</p>
          </button>
        )}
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
    const fetchData = async () => {
      const q = isAdmin 
        ? collection(db, "students")
        : query(collection(db, "students"), where("counselorId", "==", profile?.uid));
        
      const studentSnap = await getDocs(q);
      const students = studentSnap.docs.map(d => d.data());
      const uniqueCountries = new Set(students.map(s => s.country)).size;

      setMetrics({
        totalStudents: students.length,
        visaApproved: students.filter(s => s.status === 'Visa' || s.status === 'Travelled').length,
        destinations: uniqueCountries
      });
    };
    fetchData();
  }, [isAdmin, profile]);

  return (
    <div className="p-4 space-y-6">
      <section className="flex items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <Users className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight uppercase">Operational Hub</h2>
          <p className="text-xs text-slate-500 font-bold tracking-widest">SYSTEM ONLINE - {isAdmin ? 'ADMIN' : 'COUNSELOR'}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Secure Connection</span>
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
                <p className="text-[10px] text-slate-500 font-medium">Monitoring {metrics.totalStudents} application paths.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StudentsView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile, isAdmin } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", email: "", country: "", status: "Prospect" as StudentStatus });

  useEffect(() => {
    const q = isAdmin 
      ? query(collection(db, "students"), orderBy("lastContacted", "desc"))
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid), orderBy("lastContacted", "desc"));

    return onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]);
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
    setIsDialogOpen(false);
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
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase">Student CRM</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90 rounded-xl">
              <Plus className="w-4 h-4" /> New
            </Button>
          </DialogTrigger>
          <DialogContent className="dark:bg-slate-900 dark:border-slate-800">
            <DialogHeader><DialogTitle>Create Profile</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>Full Name</Label><Input className="dark:bg-slate-800" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Email</Label><Input className="dark:bg-slate-800" type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Target Country</Label><Input className="dark:bg-slate-800" value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleAddStudent} className="w-full">Save Record</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-3 border-b bg-slate-50/50 dark:bg-slate-800/50">
          <Input 
            placeholder="Search database..." 
            className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800">
              <TableRow>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Student</TableHead>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Status</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <TableCell>
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{s.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">
                      {s.country} {isAdmin && `• ${s.counselorName || 'Unassigned'}`}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn("text-[10px] font-bold uppercase tracking-wide", getStatusClass(s.status))}>
                      {s.status}
                    </Badge>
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
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function POFView() {
  const [pofRecords, setPofRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdmin, profile } = useAuth();

  useEffect(() => {
    const studentsQ = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid));

    getDocs(studentsQ).then(snap => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]));

    const pofQ = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    return onSnapshot(pofQ, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Filter records client-side if not admin based on pre-fetched students
      if (!isAdmin) {
        const myStudentIds = new Set(students.map(s => s.id));
        setPofRecords(records.filter((r: any) => myStudentIds.has(r.studentId)));
      } else {
        setPofRecords(records);
      }
    });
  }, [isAdmin, profile, students.length]);

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      return student?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
             student?.country.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [pofRecords, students, searchTerm]);

  return (
    <div className="p-4 space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4 shadow-sm">
        <div className="flex w-full items-stretch rounded-xl bg-slate-100 dark:bg-slate-800 h-11 border border-transparent focus-within:border-primary/30 transition-all">
          <div className="text-slate-400 flex items-center justify-center pl-4">
            <Search className="w-5 h-5" />
          </div>
          <input 
            className="w-full bg-transparent border-none focus:ring-0 text-sm placeholder:text-slate-400 dark:text-slate-100 px-3" 
            placeholder="Search financial records..." 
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
                  <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${percent}%` }}></div>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-400 text-[9px] uppercase font-bold">
                    {isAdmin && student ? `Assigned to: ${student.counselorName}` : ''}
                  </span>
                  <span className="text-primary text-[10px] font-bold bg-primary/10 px-2 py-0.5 rounded-md">{percent}% COMPLETE</span>
                </div>
              </div>
            </Card>
          );
        })}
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

  const handleToggleStatus = async (uid: string, currentStatus: boolean) => {
    await updateDoc(doc(db, "users", uid), { isActive: !currentStatus });
    toast({ title: `Staff ${!currentStatus ? 'Activated' : 'Disabled'}` });
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">Staff Management</h3>
        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary">ADMIN PRIVILEGES</Badge>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800">
              <TableRow>
                <TableHead className="text-xs font-bold uppercase">Staff Member</TableHead>
                <TableHead className="text-xs font-bold uppercase">Role</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.uid} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell>
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{u.name}</div>
                    <div className="text-[10px] text-slate-400 font-medium">{u.email}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={u.role === 'admin' ? 'default' : 'secondary'} className="text-[9px] uppercase font-bold">
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-400"><UserCog className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'admin')}>Promote to Admin</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'counselor')}>Set as Counselor</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleToggleStatus(u.uid, u.isActive ?? true)}>
                          {u.isActive === false ? 'Enable Account' : 'Disable Account'}
                        </DropdownMenuItem>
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
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid));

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

      // Global POF Calculation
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
    <div className="p-4 space-y-6">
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
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-80">Portfolio Funding Status</h3>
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
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Target</span>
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
  const { profile } = useAuth();

  return (
    <div className="p-4 space-y-6">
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
        <div className="text-2xl font-bold">{value}</div>
        <div className={cn("text-[10px] font-bold uppercase tracking-widest mt-1", color === 'bg-primary text-white' ? "text-white/70" : "text-slate-400")}>{title}</div>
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
