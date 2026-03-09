
"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  Timestamp,
  addDoc,
  getDocs,
  where,
  getDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, AppConfig, POFSponsor } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  CheckCircle2, 
  AlertCircle, 
  Edit2, 
  TrendingUp, 
  Plus, 
  History, 
  DollarSign, 
  MapPin, 
  Info, 
  Calendar,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, differenceInDays } from "date-fns";
import { useAuth } from "@/context/AuthContext";

export default function POFPage() {
  const [pofRecords, setPofRecords] = useState<POFRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin, profile } = useAuth();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPOF, setNewPOF] = useState({
    studentId: "",
    tuitionFees: 0,
    livingExpenses: 0,
    currency: 'GBP' as POFRecord['currency'],
    currentBalance: 0,
    maturityDate: ""
  });

  useEffect(() => {
    const fetchConfig = async () => {
      const snap = await getDoc(doc(db, "config", "meta_config"));
      if (snap.exists()) setConfig(snap.data() as AppConfig);
    };
    fetchConfig();

    const studentsQ = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    const unsubscribeStudents = onSnapshot(studentsQ, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]);
    });

    const pofQ = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    const unsubscribePOF = onSnapshot(pofQ, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as POFRecord[];
      setPofRecords(records);
      setLoading(false);
    });

    return () => { unsubscribeStudents(); unsubscribePOF(); };
  }, [isAdmin, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || (newPOF.tuitionFees + newPOF.livingExpenses) <= 0) return;
    try {
      await addDoc(collection(db, "pof_records"), {
        studentId: newPOF.studentId,
        tuitionFees: newPOF.tuitionFees,
        livingExpenses: newPOF.livingExpenses,
        requiredAmount: newPOF.tuitionFees + newPOF.livingExpenses,
        currentBalance: newPOF.currentBalance,
        currency: newPOF.currency,
        status: "Pending",
        updatedAt: Timestamp.now(),
        maturityDate: newPOF.maturityDate ? Timestamp.fromDate(new Date(newPOF.maturityDate)) : null,
        sponsors: []
      });
      setIsDialogOpen(false);
      setNewPOF({ studentId: "", tuitionFees: 0, livingExpenses: 0, currency: 'GBP', currentBalance: 0, maturityDate: "" });
      toast({ title: "Financial Tracker Initialized" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed", description: error.message });
    }
  };

  const calculateTotalNGN = (amount: number, currency: string) => {
    if (!config || currency === 'NGN') return amount;
    const rate = config.exchangeRates[currency as keyof AppConfig['exchangeRates']] || 1;
    return amount * rate;
  };

  const getCurrencySymbol = (code: string) => {
    switch(code) {
      case 'GBP': return '£';
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'CAD': return 'C$';
      default: return '₦';
    }
  };

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      if (!student) return false;
      return isAdmin || student.counselorId === profile?.uid;
    });
  }, [pofRecords, students, isAdmin, profile]);

  const adminStats = useMemo(() => {
    const totalPipeline = filteredRecords.reduce((acc, r) => acc + calculateTotalNGN(r.requiredAmount, r.currency), 0);
    const totalCollected = filteredRecords.reduce((acc, r) => acc + calculateTotalNGN(r.currentBalance, r.currency), 0);
    return {
      totalPipeline,
      totalCollected,
      gap: totalPipeline - totalCollected,
      avgReadiness: filteredRecords.length > 0 
        ? Math.round((totalCollected / totalPipeline) * 100) 
        : 0
    };
  }, [filteredRecords, config]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white uppercase">Financial Readiness Hub</h2>
          <p className="text-slate-500 font-medium">Monitoring Proof of Funds and currency risks for {filteredRecords.length} active students.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 rounded-xl px-8">
              <Plus className="w-5 h-5" />
              New Financial Track
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Setup POF Calculator</DialogTitle>
              <DialogDescription>Calculate Tuition + Living expenses based on country rules.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Target Student</Label>
                <Select value={newPOF.studentId} onValueChange={(v) => setNewPOF({...newPOF, studentId: v})}>
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue placeholder="Choose student profile" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name} ({s.country})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-xs font-bold uppercase text-slate-500">Destination Currency</Label>
                  <Select value={newPOF.currency} onValueChange={(v: any) => setNewPOF({...newPOF, currency: v})}>
                    <SelectTrigger className="h-11 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="CAD">CAD (C$)</SelectItem>
                      <SelectItem value="NGN">NGN (₦)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label className="text-xs font-bold uppercase text-slate-500">Maturity Date (28-Day Rule)</Label>
                  <Input type="date" className="h-11 rounded-xl" value={newPOF.maturityDate} onChange={e => setNewPOF({...newPOF, maturityDate: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-xs font-bold uppercase text-slate-500">Tuition Fees</Label>
                  <Input type="number" className="h-11 rounded-xl" value={newPOF.tuitionFees} onChange={e => setNewPOF({...newPOF, tuitionFees: Number(e.target.value)})} />
                </div>
                <div className="grid gap-2">
                  <Label className="text-xs font-bold uppercase text-slate-500">Living Expenses</Label>
                  <Input type="number" className="h-11 rounded-xl" value={newPOF.livingExpenses} onChange={e => setNewPOF({...newPOF, livingExpenses: Number(e.target.value)})} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Current Balance</Label>
                <Input type="number" className="h-11 rounded-xl" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddPOF} className="w-full h-12 text-base font-bold bg-primary rounded-xl">Initialize Financial Engine</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard title="Total Required (₦)" value={adminStats.totalPipeline} icon={<TrendingUp className="w-5 h-5 text-primary" />} />
          <StatCard title="Total Collected (₦)" value={adminStats.totalCollected} icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />} />
          <StatCard title="Financial Gap (₦)" value={adminStats.gap} icon={<AlertCircle className="w-5 h-5 text-red-500" />} />
          <StatCard title="Global Readiness" value={`${adminStats.avgReadiness}%`} icon={<History className="w-5 h-5 text-amber-500" />} progress={adminStats.avgReadiness} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          const gap = record.requiredAmount - record.currentBalance;
          const gapNGN = calculateTotalNGN(gap, record.currency);
          const isStale = record.maturityDate ? differenceInDays(record.maturityDate.toDate(), new Date()) < 0 : false;
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border-slate-200 dark:border-slate-800 overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 group">
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800">
                    <img alt="Student" src={`https://picsum.photos/seed/${record.id}/200`} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white leading-none mb-1.5">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{student?.country || "DESTINATION TBD"}</span>
                    </div>
                  </div>
                </div>
                <Badge className={cn("text-[9px] font-bold px-2.5 py-1 rounded-full uppercase", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
                  {record.status}
                </Badge>
              </div>

              <CardContent className="p-6 space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight text-slate-400">
                    <span>Readiness Progress</span>
                    <span className="text-slate-900 dark:text-white">{percent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden shadow-inner relative">
                    <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${percent}%` }}></div>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase">
                    <span className="text-slate-400">Current Balance</span>
                    <span className="text-primary">{getCurrencySymbol(record.currency)}{record.currentBalance.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[8px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
                      <DollarSign className="w-3 h-3" /> Gap in NGN
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">₦{gapNGN.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[8px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Maturity
                    </p>
                    <p className={cn("text-sm font-bold", isStale ? "text-red-500" : "text-slate-900 dark:text-white")}>
                      {record.maturityDate ? format(record.maturityDate.toDate(), 'MMM d, yyyy') : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-medium text-slate-500">{record.sponsors?.length || 0} Sponsors</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 text-xs font-bold uppercase text-primary hover:bg-primary/5 gap-2">
                    Manage Details <Edit2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, progress }: { title: string, value: string | number, icon: React.ReactNode, progress?: number }) {
  return (
    <Card className="p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border-slate-200 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">{icon}</div>
      </div>
      <div>
        <div className="text-2xl font-black text-slate-900 dark:text-white leading-none mb-1">
          {typeof value === 'number' ? `₦${value.toLocaleString()}` : value}
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{title}</p>
        {progress !== undefined && (
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-primary h-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
          </div>
        )}
      </div>
    </Card>
  );
}
