"use client";

import { useState, useEffect } from "react";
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
  where
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, POFRecord, POFStatus } from "@/lib/types";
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
import { Wallet, CheckCircle2, AlertCircle, Edit2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export default function POFPage() {
  const [pofRecords, setPofRecords] = useState<(POFRecord & { studentName: string })[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPOF, setNewPOF] = useState({
    studentId: "",
    requiredAmount: 0,
    currentBalance: 0,
    status: "Pending" as POFStatus
  });

  useEffect(() => {
    const fetchStudents = async () => {
      const snap = await getDocs(collection(db, "students"));
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]);
    };
    fetchStudents();

    const q = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map(doc => {
        const data = doc.data();
        const student = students.find(s => s.id === data.studentId);
        return {
          id: doc.id,
          ...data,
          studentName: student?.name || "Unknown Student"
        } as any;
      });
      setPofRecords(records);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [students]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || newPOF.requiredAmount <= 0) return;
    try {
      await addDoc(collection(db, "pof_records"), {
        ...newPOF,
        updatedAt: Timestamp.now()
      });
      setIsDialogOpen(false);
      setNewPOF({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" });
      toast({ title: "POF Record created" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed", description: error.message });
    }
  };

  const handleUpdateAmount = async (id: string, current: number) => {
    try {
      await updateDoc(doc(db, "pof_records", id), {
        currentBalance: current,
        updatedAt: Timestamp.now()
      });
      toast({ title: "Balance updated" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed", description: error.message });
    }
  };

  const toggleStatus = async (id: string, currentStatus: POFStatus) => {
    const newStatus = currentStatus === 'Pending' ? 'Verified' : 'Pending';
    try {
      await updateDoc(doc(db, "pof_records", id), {
        status: newStatus,
        updatedAt: Timestamp.now()
      });
      toast({ title: `Record marked as ${newStatus}` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed", description: error.message });
    }
  };

  const calculatePercent = (current: number, required: number) => {
    if (required === 0) return 0;
    const p = (current / required) * 100;
    return Math.min(Math.round(p), 100);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(val);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-slate-500 text-sm font-medium">Track Proof of Funds (POF) requirements and balances.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-secondary hover:bg-secondary/90 shadow-lg shadow-secondary/20">
              <TrendingUp className="w-4 h-4" />
              New POF Track
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Setup POF Tracker</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Student</Label>
                <Select value={newPOF.studentId} onValueChange={(v) => setNewPOF({...newPOF, studentId: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Student" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Required Amount (₦)</Label>
                <Input 
                  type="number" 
                  value={newPOF.requiredAmount} 
                  onChange={e => setNewPOF({...newPOF, requiredAmount: Number(e.target.value)})}
                />
              </div>
              <div className="grid gap-2">
                <Label>Current Balance (₦)</Label>
                <Input 
                  type="number" 
                  value={newPOF.currentBalance} 
                  onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddPOF}>Start Tracking</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pofRecords.length === 0 && !loading && (
          <Card className="col-span-full border-dashed p-12 text-center">
            <Wallet className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">No POF trackers active</h3>
            <p className="text-slate-400">Start tracking financial readiness for students.</p>
          </Card>
        )}
        {pofRecords.map((record) => {
          const percent = calculatePercent(record.currentBalance, record.requiredAmount);
          return (
            <Card key={record.id} className="border-slate-200 overflow-hidden group hover:shadow-xl transition-bsi">
              <CardHeader className="pb-2 space-y-0">
                <div className="flex justify-between items-start">
                  <Badge variant={record.status === 'Verified' ? 'default' : 'secondary'} className="mb-2">
                    {record.status}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-slate-300 group-hover:text-primary"
                    onClick={() => toggleStatus(record.id, record.status)}
                  >
                    <CheckCircle2 className={cn("w-5 h-5", record.status === 'Verified' && "text-emerald-500")} />
                  </Button>
                </div>
                <CardTitle className="text-lg font-bold truncate">{record.studentName}</CardTitle>
                <CardDescription className="flex items-center gap-1.5">
                  Goal: {formatCurrency(record.requiredAmount)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                    <span>Progress</span>
                    <span>{percent}%</span>
                  </div>
                  <Progress value={percent} className="h-2" />
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <div className="text-sm font-bold text-primary">
                    {formatCurrency(record.currentBalance)}
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 gap-2 border-slate-200">
                        <Edit2 className="w-3.5 h-3.5" />
                        Update
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Update Balance for {record.studentName}</DialogTitle>
                      </DialogHeader>
                      <div className="py-4 space-y-4">
                        <div className="grid gap-2">
                          <Label>Current Account Balance (₦)</Label>
                          <Input 
                            type="number" 
                            defaultValue={record.currentBalance} 
                            id={`balance-${record.id}`}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={() => {
                          const val = (document.getElementById(`balance-${record.id}`) as HTMLInputElement).value;
                          handleUpdateAmount(record.id, Number(val));
                        }}>Save Changes</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
