"use client";

import { useStudents } from "@/hooks/useStudents";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  WalletCards, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Search,
  Filter
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function FinancePage() {
  const { students, updateStudent, loading } = useStudents();
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUpdateFund = async (studentId: string, field: 'pofRequired' | 'pofCurrent', value: string) => {
    const numValue = parseFloat(value) || 0;
    await updateStudent(studentId, { [field]: numValue });
  };

  const handleToggleStatus = async (studentId: string, currentStatus: string | undefined) => {
    const nextStatus = currentStatus === 'Verified' ? 'Pending' : 'Verified';
    await updateStudent(studentId, { pofStatus: nextStatus as any });
    toast({
      title: "Finance Status Updated",
      description: `Dossier status changed to ${nextStatus}.`,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Financial Hub & POF Tracker</h1>
          <p className="text-muted-foreground text-sm font-medium">Verify student bank balances and financial compliance.</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search dossiers..." 
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="w-4 h-4" />
          Filter Stage
        </Button>
      </div>

      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/50">
              <TableHead className="w-[200px] text-[10px] font-black uppercase tracking-widest">Student</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Required Funds</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Current Balance</TableHead>
              <TableHead className="w-[250px] text-[10px] font-black uppercase tracking-widest">Compliance Progress</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Verification</TableHead>
              <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : filteredStudents.map((student) => {
              const required = student.pofRequired || 1;
              const current = student.pofCurrent || 0;
              const progress = Math.min(Math.round((current / required) * 100), 100);

              return (
                <TableRow key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell>
                    <p className="font-bold text-slate-900 truncate">{student.name}</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">{student.status}</p>
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="number" 
                      defaultValue={student.pofRequired} 
                      className="h-8 w-24 text-xs font-bold"
                      onBlur={(e) => handleUpdateFund(student.id, 'pofRequired', e.target.value)}
                    />
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="number" 
                      defaultValue={student.pofCurrent} 
                      className="h-8 w-24 text-xs font-bold"
                      onBlur={(e) => handleUpdateFund(student.id, 'pofCurrent', e.target.value)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-black uppercase">
                        <span className="text-slate-500">Coverage</span>
                        <span className={progress >= 100 ? "text-green-600" : "text-primary"}>{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-1.5" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={`text-[9px] font-black uppercase px-2 py-0.5 border-none ${
                        student.pofStatus === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {student.pofStatus || 'Pending'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 gap-2 text-[10px] font-black uppercase hover:text-primary"
                      onClick={() => handleToggleStatus(student.id, student.pofStatus)}
                    >
                      {student.pofStatus === 'Verified' ? (
                        <AlertCircle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {student.pofStatus === 'Verified' ? 'Revoke' : 'Verify'}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
