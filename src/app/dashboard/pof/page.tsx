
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
  getDoc,
  where,
  arrayUnion,
  deleteDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, POFRecord, AppConfig, UserProfile } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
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
  Plus, 
  History, 
  MapPin, 
  Search,
  Upload,
  Edit,
  Trash2
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";

export default function POFPage() {
  const [pofRecords, setPofRecords] = useState<POFRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { isAdmin, isFinance, profile } = useAuth();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<POFRecord | null>(null);

  const [newPOF, setNewPOF] = useState({
    studentId: "",
    tuitionFees: 0,
    livingExpenses: 0,
    currency: 'GBP' as POFRecord['currency'],
    currentBalance: 0,
    maturityDate: "",
    linkedUserId: ""
  });

  useEffect(() => {
    getDoc(doc(db, "config", "meta_config")).then(snap => {
       if (snap.exists()) setConfig(snap.data() as AppConfig);
    });

    const studentsQ = isAdmin || isFinance
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    onSnapshot(studentsQ, (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]));
    onSnapshot(query(collection(db, "pof_records"), orderBy("updatedAt", "desc")), (snap) => setPofRecords(snap.docs.map(d => ({ id: d.id, ...d.data() })) as POFRecord[]));
  }, [isAdmin, isFinance, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || (newPOF.tuitionFees + newPOF.livingExpenses) <= 0) return;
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
      history: [{
        amount: newPOF.currentBalance,
        updatedAt: Timestamp.now(),
        updatedBy: profile?.name || "System"
      }]
    });
    setIsDialogOpen(false);
    resetForm();
    toast({ title: "Financial Tracker Initialized" });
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
      linkedUserId: ""
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };

  const handleUpdatePOF = async () => {
    if (!selectedRecord) return;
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
    toast({ title: "Financial Record Adjusted" });
  };

  const resetForm = () => {
    setNewPOF({ studentId: "", tuitionFees: 0, livingExpenses: 0, currency: 'GBP', currentBalance: 0, maturityDate: "", linkedUserId: "" });
    setSelectedRecord(null);
    setIsEditMode(false);
  };

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      if (!student) return false;
      return student.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [pofRecords, students, searchTerm]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Financial Hub</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Monitoring Proof of Funds for {filteredRecords.length} records</p>
        </div>
        <div className="flex items-center gap-4">
          <Input 
            placeholder="Filter by student..." 
            className="w-64 h-11 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="gap-2 bg-primary rounded-xl px-8 font-black uppercase text-[10px]">
            <Plus className="w-5 h-5" /> New Tracker
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          
          return (
            <Card key={record.id} className="bg-white rounded-[2rem] shadow-sm border-none overflow-hidden transition-all hover:shadow-2xl">
              <div className="p-8 border-b border-slate-50 flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">{getInitials(student?.name || 'S')}</div>
                  <div>
                    <h3 className="font-black text-slate-900 leading-none mb-2">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1.5 text-slate-400 text-[9px] font-black uppercase"><MapPin className="w-3.5 h-3.5" /><span>{student?.country || "DESTINATION TBD"}</span></div>
                  </div>
                </div>
                <Badge className={cn("text-[8px] font-black uppercase", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>{record.status}</Badge>
              </div>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[10px] font-black uppercase text-slate-400">Progress</p>
                    <p className="text-2xl font-black text-primary">{percent}%</p>
                  </div>
                  <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${percent}%` }}></div>
                  </div>
                </div>
                <div className="flex gap-2">
                   <Button variant="ghost" size="sm" onClick={() => handleEditPOF(record)} className="text-[9px] font-black uppercase"><Edit className="w-4 h-4 mr-1" /> Edit</Button>
                   <Button variant="ghost" size="sm" onClick={() => { if(confirm("Purge record?")) deleteDoc(doc(db, "pof_records", record.id)) }} className="text-red-500 text-[9px] font-black uppercase"><Trash2 className="w-4 h-4 mr-1" /> Delete</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(v) => { if(!v) resetForm(); setIsDialogOpen(v); }}>
        <DialogContent className="sm:max-w-[550px] rounded-[2.5rem] p-10">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase">{isEditMode ? 'Adjust Financial Record' : 'Financial Tracker'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6">
            <div className="grid gap-2">
              <Label className="text-[10px] font-black uppercase">Target Student Profile</Label>
              <Select disabled={isEditMode} value={newPOF.studentId} onValueChange={(v) => setNewPOF({...newPOF, studentId: v})}>
                <SelectTrigger className="h-14 rounded-2xl"><SelectValue placeholder="Identify student profile..." /></SelectTrigger>
                <SelectContent>{students.map(s => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">Tuition</Label><Input type="number" value={newPOF.tuitionFees} onChange={e => setNewPOF({...newPOF, tuitionFees: Number(e.target.value)})} /></div>
              <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">Balance</Label><Input type="number" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} /></div>
            </div>
          </div>
          <DialogFooter className="mt-8">
            <Button onClick={isEditMode ? handleUpdatePOF : handleAddPOF} className="w-full h-14 text-[10px] font-black uppercase bg-primary rounded-2xl shadow-xl">
                {isEditMode ? 'Apply Adjustments' : 'Deploy Financial Tracker'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
