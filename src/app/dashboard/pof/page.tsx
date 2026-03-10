"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  Timestamp,
  addDoc,
  getDoc,
  where,
  arrayUnion,
  deleteDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, AppConfig, UserProfile, BankTransaction } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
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
  Calendar,
  Users,
  Search,
  FileText,
  Upload,
  Loader2,
  ArrowRight,
  Edit,
  Trash2
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { analyzeBankStatement } from "@/ai/flows/analyze-bank-statement";

export default function POFPage() {
  const [pofRecords, setPofRecords] = useState<POFRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { isAdmin, isFinance, profile } = useAuth();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<POFRecord | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const [newPOF, setNewPOF] = useState({
    studentId: "",
    tuitionFees: 0,
    livingExpenses: 0,
    currency: 'GBP' as POFRecord['currency'],
    currentBalance: 0,
    maturityDate: "",
    linkedUserId: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      const snap = await getDoc(doc(db, "config", "meta_config"));
      if (snap.exists()) setConfig(snap.data() as AppConfig);
    };
    fetchConfig();

    const studentsQ = isAdmin || isFinance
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

    const usersQ = query(collection(db, "users"), where("role", "==", "student"));
    const unsubscribeUsers = onSnapshot(usersQ, (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });

    return () => { unsubscribeStudents(); unsubscribePOF(); unsubscribeUsers(); };
  }, [isAdmin, isFinance, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || (newPOF.tuitionFees + newPOF.livingExpenses) <= 0) return;
    try {
      const student = students.find(s => s.id === newPOF.studentId);
      await addDoc(collection(db, "pof_records"), {
        studentId: newPOF.studentId,
        studentName: student?.name || "Unknown",
        tuitionFees: newPOF.tuitionFees,
        livingExpenses: newPOF.livingExpenses,
        requiredAmount: newPOF.tuitionFees + newPOF.livingExpenses,
        currentBalance: newPOF.currentBalance,
        currency: newPOF.currency,
        status: "Pending",
        updatedAt: Timestamp.now(),
        maturityDate: newPOF.maturityDate ? Timestamp.fromDate(new Date(newPOF.maturityDate)) : null,
        sponsors: [],
        linkedUserId: newPOF.linkedUserId || null,
        history: [{
          amount: newPOF.currentBalance,
          updatedAt: Timestamp.now(),
          updatedBy: profile?.name || "System"
        }]
      });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: "Financial Tracker Initialized" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed", description: error.message });
    }
  };

  const handleEditPOF = (record: POFRecord) => {
    setSelectedRecord(record);
    setNewPOF({
      studentId: record.studentId,
      tuitionFees: record.tuitionFees,
      livingExpenses: record.livingExpenses,
      currency: record.currency,
      currentBalance: record.currentBalance,
      maturityDate: record.maturityDate ? format(record.maturityDate.toDate(), 'yyyy-MM-dd') : "",
      linkedUserId: record.linkedUserId || ""
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };

  const handleUpdatePOF = async () => {
    if (!selectedRecord) return;
    try {
      await updateDoc(doc(db, "pof_records", selectedRecord.id), {
        tuitionFees: newPOF.tuitionFees,
        livingExpenses: newPOF.livingExpenses,
        requiredAmount: newPOF.tuitionFees + newPOF.livingExpenses,
        currentBalance: newPOF.currentBalance,
        currency: newPOF.currency,
        updatedAt: Timestamp.now(),
        maturityDate: newPOF.maturityDate ? Timestamp.fromDate(new Date(newPOF.maturityDate)) : null,
      });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: "Financial Node Adjusted" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Update Failed", description: error.message });
    }
  };

  const handleDeletePOF = async (id: string) => {
    if (confirm("Terminate this financial track? This action is permanent.")) {
      try {
        await deleteDoc(doc(db, "pof_records", id));
        toast({ title: "Track Purged" });
      } catch (error: any) {
        toast({ variant: "destructive", title: "Deletion Failed", description: error.message });
      }
    }
  };

  const resetForm = () => {
    setNewPOF({ studentId: "", tuitionFees: 0, livingExpenses: 0, currency: 'GBP', currentBalance: 0, maturityDate: "", linkedUserId: "" });
    setSelectedRecord(null);
    setIsEditMode(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedRecord) return;

    setAnalyzing(true);
    setIsAnalysisOpen(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUri = event.target?.result as string;
      try {
        const result = await analyzeBankStatement({ documentDataUri: dataUri });
        setAnalysisResult(result);
        setAnalyzing(false);
      } catch (err: any) {
        toast({ variant: "destructive", title: "AI Analysis Failed", description: err.message });
        setAnalyzing(false);
        setIsAnalysisOpen(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const applyAnalysis = async () => {
    if (!selectedRecord || !analysisResult) return;

    const newBalance = analysisResult.accountDetails.closingBalance;
    await updateDoc(doc(db, "pof_records", selectedRecord.id), {
      currentBalance: newBalance,
      updatedAt: Timestamp.now(),
      extractedTransactions: analysisResult.transactions,
      history: arrayUnion({
        amount: newBalance,
        updatedAt: Timestamp.now(),
        updatedBy: `${profile?.name} (via AI)`
      })
    });

    toast({ title: "Statement Data Applied", description: `Balance updated to ${selectedRecord.currency} ${newBalance.toLocaleString()}` });
    setIsAnalysisOpen(false);
    setAnalysisResult(null);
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
      const isVisible = isAdmin || isFinance || student.counselorId === profile?.uid;
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
      return isVisible && matchesSearch;
    });
  }, [pofRecords, students, isAdmin, isFinance, profile, searchTerm]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Financial Readiness Hub</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Monitoring Proof of Funds for {filteredRecords.length} intake nodes</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Filter by student..." 
              className="pl-10 h-11 rounded-xl dark:bg-slate-900 dark:border-slate-800 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} size="lg" className="gap-2 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 rounded-xl px-8 font-black uppercase tracking-widest text-[10px]">
            <Plus className="w-5 h-5" /> New Financial Track
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          const gap = record.requiredAmount - record.currentBalance;
          const gapNGN = calculateTotalNGN(gap, record.currency);
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border-none overflow-hidden transition-all hover:shadow-2xl hover:-translate-y-1 group relative">
              <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs shadow-inner">
                    {getInitials(student?.name || 'S')}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 dark:text-white leading-none mb-2">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1.5 text-slate-400 text-[9px] font-black uppercase tracking-widest"><MapPin className="w-3.5 h-3.5" /><span>{student?.country || "DESTINATION TBD"}</span></div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge className={cn("text-[8px] font-black px-3 py-1 rounded-full uppercase border-none", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>{record.status}</Badge>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => handleEditPOF(record)} className="h-7 w-7 rounded-lg text-slate-400 hover:text-primary"><Edit className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeletePOF(record.id)} className="h-7 w-7 rounded-lg text-slate-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </div>
              <CardContent className="p-8 space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Required</p>
                      <p className="text-lg font-black dark:text-white">{getCurrencySymbol(record.currency)} {record.requiredAmount.toLocaleString()}</p>
                    </div>
                    <p className="text-3xl font-black text-primary">{percent}%</p>
                  </div>
                  <div className="w-full bg-slate-50 dark:bg-slate-800 h-3 rounded-full overflow-hidden shadow-inner relative">
                    <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${percent}%` }}></div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none">
                    <p className="text-[9px] uppercase font-black text-slate-400 mb-1 tracking-widest">Deficit in NGN</p>
                    <p className="text-sm font-black text-slate-900 dark:text-white">₦{gapNGN.toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none">
                    <p className="text-[9px] uppercase font-black text-slate-400 mb-1 tracking-widest">Maturity Date</p>
                    <p className="text-sm font-black text-slate-900 dark:text-white">{record.maturityDate ? format(record.maturityDate.toDate(), 'MMM d, yyyy') : 'N/A'}</p>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1 h-12 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 dark:border-slate-800"
                    onClick={() => {
                      setSelectedRecord(record);
                      fileInputRef.current?.click();
                    }}
                  >
                    <Upload className="w-4 h-4" /> Scan Statement
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl bg-slate-50 dark:bg-slate-800">
                        <History className="w-4 h-4 text-slate-400" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md rounded-[2rem] p-8 dark:bg-slate-900 dark:border-slate-800">
                       <DialogHeader>
                          <DialogTitle className="text-xl font-black uppercase tracking-tight dark:text-white">Transmission History</DialogTitle>
                          <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Balance adjustment logs for {student?.name}</DialogDescription>
                       </DialogHeader>
                       <div className="space-y-4 max-h-80 overflow-y-auto pr-2 mt-4">
                          {record.history?.slice().reverse().map((h, i) => (
                            <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
                               <div>
                                  <p className="text-xs font-black dark:text-white">{getCurrencySymbol(record.currency)} {h.amount.toLocaleString()}</p>
                                  <p className="text-[9px] text-slate-400 font-bold uppercase">{h.updatedBy}</p>
                               </div>
                               <p className="text-[9px] font-black text-slate-400">{format(h.updatedAt.toDate(), 'MMM d, p')}</p>
                            </div>
                          ))}
                       </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <input 
        type="file" 
        accept="image/*,.pdf,.doc,.docx" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
      />

      <Dialog open={isAnalysisOpen} onOpenChange={setIsAnalysisOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-[2.5rem] p-10 dark:bg-slate-900 dark:border-slate-800">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight dark:text-white">Intelligence Scanner</DialogTitle>
            <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-primary">Analyzing document node using GenAI</DialogDescription>
          </DialogHeader>
          
          {analyzing ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-6">
               <Loader2 className="w-16 h-16 text-primary animate-spin" />
               <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">Deep scanning document assets...</p>
            </div>
          ) : analysisResult ? (
            <div className="space-y-8 animate-in fade-in duration-500">
               <div className="grid grid-cols-2 gap-6">
                  <div className="p-6 rounded-[2rem] bg-slate-50 dark:bg-slate-800">
                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Account Holder</p>
                     <p className="text-sm font-black dark:text-white">{analysisResult.accountDetails.accountName}</p>
                     <p className="text-[10px] text-slate-400 mt-1 font-bold">{analysisResult.accountDetails.accountNumber}</p>
                  </div>
                  <div className="p-6 rounded-[2rem] bg-primary/10 border-2 border-primary/20">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-2">Detected Balance</p>
                     <p className="text-2xl font-black text-primary">{analysisResult.accountDetails.currency} {analysisResult.accountDetails.closingBalance.toLocaleString()}</p>
                  </div>
               </div>

               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Extracted Transactions</h4>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                     {analysisResult.transactions.map((t: BankTransaction, i: number) => (
                       <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex justify-between items-center text-[10px]">
                          <div>
                             <p className="font-black truncate w-40 dark:text-white">{t.description}</p>
                             <p className="text-slate-400 font-bold">{t.date}</p>
                          </div>
                          <p className={cn("font-black", t.type === 'credit' ? "text-emerald-600" : "text-red-600")}>
                             {t.type === 'credit' ? '+' : '-'}{t.amount.toLocaleString()}
                          </p>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20">
                  <p className="text-[9px] font-black uppercase tracking-widest text-amber-700 mb-1">AI Intelligence Summary</p>
                  <p className="text-[11px] font-medium leading-relaxed text-amber-800 dark:text-amber-400">{analysisResult.summary}</p>
               </div>

               <DialogFooter className="mt-8">
                  <Button onClick={applyAnalysis} className="w-full h-14 bg-primary rounded-2xl font-black uppercase tracking-widest text-[10px] gap-2 shadow-2xl shadow-primary/30">
                     <CheckCircle2 className="w-5 h-5" /> Synchronize Detected Balance
                  </Button>
               </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={isDialogOpen} onOpenChange={(v) => { if(!v) resetForm(); setIsDialogOpen(v); }}>
        <DialogContent className="sm:max-w-[550px] rounded-[2.5rem] p-10 dark:bg-slate-900 dark:border-slate-800">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight dark:text-white">{isEditMode ? 'Adjust Financial Node' : 'Financial Tracker Node'}</DialogTitle>
            <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{isEditMode ? 'Modify tracking parameters' : 'Initialize Proof of Funds pipeline for intake'}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-8 py-6">
            <div className="grid gap-3">
              <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Student Record</Label>
              <Select disabled={isEditMode} value={newPOF.studentId} onValueChange={(v) => {
                const s = students.find(x => x.id === v);
                setNewPOF({...newPOF, studentId: v, linkedUserId: s?.linkedUserId || ""});
              }}>
                <SelectTrigger className="h-14 rounded-2xl dark:bg-slate-900 dark:border-slate-800 dark:text-white"><SelectValue placeholder="Identify student record..." /></SelectTrigger>
                <SelectContent>{students.map(s => (<SelectItem key={s.id} value={s.id}>{s.name} ({s.email})</SelectItem>))}</SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="grid gap-3">
                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Base Currency</Label>
                <Select value={newPOF.currency} onValueChange={(v: any) => setNewPOF({...newPOF, currency: v})}>
                  <SelectTrigger className="h-14 rounded-2xl dark:bg-slate-900 dark:border-slate-800 dark:text-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GBP">GBP (£)</SelectItem><SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem><SelectItem value="CAD">CAD (C$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3">
                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Maturity Deadline</Label>
                <Input type="date" className="h-14 rounded-2xl dark:bg-slate-900 dark:border-slate-800 dark:text-white" value={newPOF.maturityDate} onChange={e => setNewPOF({...newPOF, maturityDate: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="grid gap-3">
                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Tuition Threshold</Label>
                <Input type="number" className="h-14 rounded-2xl dark:bg-slate-900 dark:border-slate-800 dark:text-white" value={newPOF.tuitionFees} onChange={e => setNewPOF({...newPOF, tuitionFees: Number(e.target.value)})} />
              </div>
              <div className="grid gap-3">
                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Living Allowance</Label>
                <Input type="number" className="h-14 rounded-2xl dark:bg-slate-900 dark:border-slate-800 dark:text-white" value={newPOF.livingExpenses} onChange={e => setNewPOF({...newPOF, livingExpenses: Number(e.target.value)})} />
              </div>
            </div>
            
            <div className="grid gap-3">
                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{isEditMode ? 'Override Current Balance' : 'Initial Balance Injection'}</Label>
                <Input type="number" className="h-14 rounded-2xl bg-primary/5 border-primary/20 font-black text-primary" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} />
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button onClick={isEditMode ? handleUpdatePOF : handleAddPOF} className="w-full h-14 text-[10px] font-black uppercase tracking-[0.2em] bg-primary rounded-2xl shadow-2xl shadow-primary/30">
                {isEditMode ? 'Apply Protocol Adjustments' : 'Deploy Financial Engine'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

