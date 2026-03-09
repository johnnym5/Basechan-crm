"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  updateDoc,
  doc,
  Timestamp,
  addDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Users, 
  Send, 
  Plane, 
  Wallet, 
  TrendingUp, 
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Filter,
  Globe,
  Calendar,
  Mail,
  MoreVertical,
  Edit2,
  AlertCircle
} from "lucide-react";
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts";
import { formatDistanceToNow, format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { SidebarNav } from "@/components/dashboard/SidebarNav";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="min-h-screen flex bg-background">
      <SidebarNav activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1 flex flex-col">
        <DashboardHeader activeTab={activeTab} />
        <main className="p-8 ml-64 overflow-y-auto max-h-screen">
          {activeTab === "overview" && <OverviewView />}
          {activeTab === "students" && <StudentsView />}
          {activeTab === "pof" && <POFView />}
          {activeTab === "reports" && <div className="text-center p-20 text-slate-400">Reports module coming soon...</div>}
        </main>
      </div>
    </div>
  );
}

function OverviewView() {
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    applied: 0,
    visa: 0,
    travelled: 0,
    totalPof: 0,
    verifiedPof: 0
  });

  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const studentSnap = await getDocs(collection(db, "students"));
      const pofSnap = await getDocs(collection(db, "pof_records"));
      
      const students = studentSnap.docs.map(d => d.data());
      const pof = pofSnap.docs.map(d => d.data());

      setMetrics({
        totalStudents: students.length,
        applied: students.filter(s => s.status === 'Applied').length,
        visa: students.filter(s => s.status === 'Visa').length,
        travelled: students.filter(s => s.status === 'Travelled').length,
        totalPof: pof.length,
        verifiedPof: pof.filter(p => p.status === 'Verified').length
      });

      const activityQuery = query(
        collection(db, "students"), 
        orderBy("lastContacted", "desc"), 
        limit(5)
      );
      const activitySnap = await getDocs(activityQuery);
      setRecentActivities(activitySnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })));

      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  const chartData = [
    { name: 'Prospects', value: metrics.totalStudents - metrics.applied - metrics.visa - metrics.travelled },
    { name: 'Applied', value: metrics.applied },
    { name: 'Visa', value: metrics.visa },
    { name: 'Travelled', value: metrics.travelled },
  ];

  if (loading) return <div className="flex items-center justify-center h-full py-20"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-6 h-6" />} description="Active prospects & applicants" color="bg-primary/10 text-primary" />
        <MetricCard title="Visa Processing" value={metrics.visa} icon={<Send className="w-6 h-6" />} description="In progress applications" color="bg-secondary/10 text-secondary" />
        <MetricCard title="Successful Travels" value={metrics.travelled} icon={<Plane className="w-6 h-6" />} description="Life-changing journeys" color="bg-emerald-100 text-emerald-600" />
        <MetricCard title="POF Verified" value={`${metrics.verifiedPof}/${metrics.totalPof}`} icon={<Wallet className="w-6 h-6" />} description="Verified financial proof" color="bg-blue-100 text-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Application Funnel
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {recentActivities.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  No recent activity recorded
                </div>
              ) : (
                recentActivities.map((activity) => (
                  <ActivityItem 
                    key={activity.id}
                    icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    title={`${activity.name} status: ${activity.status}`}
                    time={formatDistanceToNow(activity.lastContacted.toDate(), { addSuffix: true })}
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StudentsView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", email: "", country: "", status: "Prospect" as StudentStatus });

  useEffect(() => {
    const q = query(collection(db, "students"), orderBy("lastContacted", "desc"));
    return onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]);
      setLoading(false);
    });
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: StudentStatus) => {
    await updateDoc(doc(db, "students", id), { status: newStatus, lastContacted: Timestamp.now() });
    toast({ title: "Status updated successfully" });
  };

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
    toast({ title: "Student added successfully" });
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex justify-end gap-3">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4" /> Add Student
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Student Prospect</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>Full Name</Label><Input value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Email</Label><Input type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Target Country</Label><Input value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleAddStudent}>Create Profile</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b bg-slate-50/50 flex items-center justify-between">
          <div className="relative w-96">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Search students..." className="pl-10 border-slate-200" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>Student Info</TableHead><TableHead>Status</TableHead><TableHead>Country</TableHead><TableHead>Last Contacted</TableHead><TableHead></TableHead></TableRow></TableHeader>
          <TableBody>
            {loading ? <TableRow><TableCell colSpan={5} className="h-32 text-center">Loading...</TableCell></TableRow> : 
            filteredStudents.map((student) => (
              <TableRow key={student.id}>
                <TableCell><div className="flex flex-col"><span className="font-bold">{student.name}</span><span className="text-xs text-slate-400">{student.email}</span></div></TableCell>
                <TableCell><Badge variant="secondary">{student.status}</Badge></TableCell>
                <TableCell>{student.country}</TableCell>
                <TableCell>{format(student.lastContacted.toDate(), 'MMM d, yyyy')}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleUpdateStatus(student.id, 'Applied')}>Set as Applied</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(student.id, 'Visa')}>Set as Visa</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(student.id, 'Travelled')}>Set as Travelled</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function POFView() {
  const [pofRecords, setPofRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPOF, setNewPOF] = useState({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" as POFStatus });

  useEffect(() => {
    getDocs(collection(db, "students")).then(snap => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]));
    const q = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setPofRecords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
  }, []);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || newPOF.requiredAmount <= 0) return;
    await addDoc(collection(db, "pof_records"), { ...newPOF, updatedAt: Timestamp.now() });
    setIsDialogOpen(false);
    setNewPOF({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" });
    toast({ title: "POF Record created" });
  };

  const handleUpdateAmount = async (id: string, current: number) => {
    await updateDoc(doc(db, "pof_records", id), { currentBalance: current, updatedAt: Timestamp.now() });
    toast({ title: "Balance updated" });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-end">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-secondary text-secondary-foreground"><TrendingUp className="w-4 h-4" /> New POF Track</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Setup POF Tracker</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>Student</Label><Select value={newPOF.studentId} onValueChange={v => setNewPOF({...newPOF, studentId: v})}><SelectTrigger><SelectValue placeholder="Select Student" /></SelectTrigger><SelectContent>{students.map(s => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}</SelectContent></Select></div>
              <div className="grid gap-2"><Label>Required Amount (₦)</Label><Input type="number" onChange={e => setNewPOF({...newPOF, requiredAmount: Number(e.target.value)})} /></div>
              <div className="grid gap-2"><Label>Current Balance (₦)</Label><Input type="number" onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} /></div>
            </div>
            <DialogFooter><Button onClick={handleAddPOF}>Start Tracking</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pofRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          return (
            <Card key={record.id} className="border-slate-200">
              <CardHeader>
                <Badge variant={record.status === 'Verified' ? 'default' : 'secondary'}>{record.status}</Badge>
                <CardTitle className="mt-2">{student?.name || "Unknown Student"}</CardTitle>
                <CardDescription>Goal: ₦{record.requiredAmount.toLocaleString()}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><div className="flex justify-between text-xs font-bold"><span>Progress</span><span>{percent}%</span></div><Progress value={percent} className="h-2" /></div>
                <div className="flex justify-between items-center"><span className="font-bold text-primary">₦{record.currentBalance.toLocaleString()}</span>
                  <Dialog><DialogTrigger asChild><Button variant="outline" size="sm">Update</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Update Balance</DialogTitle></DialogHeader><div className="py-4"><Input type="number" id={`bal-${record.id}`} defaultValue={record.currentBalance} /></div><DialogFooter><Button onClick={() => handleUpdateAmount(record.id, Number((document.getElementById(`bal-${record.id}`) as HTMLInputElement).value))}>Save</Button></DialogFooter></DialogContent></Dialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, description, color }: any) {
  return (
    <Card className="border-slate-200 shadow-sm hover:shadow-md transition-bsi">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4"><div className={`p-3 rounded-xl ${color}`}>{icon}</div></div>
        <div className="space-y-1"><h4 className="text-sm font-medium text-slate-500">{title}</h4><p className="text-3xl font-bold text-slate-900">{value}</p><p className="text-xs text-slate-400 font-medium">{description}</p></div>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ icon, title, time }: any) {
  return (
    <div className="p-4 flex gap-3 items-start hover:bg-slate-50 transition-bsi">
      <div className="mt-0.5">{icon}</div>
      <div><p className="text-sm font-semibold text-slate-800 leading-tight">{title}</p><p className="text-[10px] text-slate-400 font-medium uppercase mt-1">{time}</p></div>
    </div>
  );
}
