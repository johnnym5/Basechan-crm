"use client";

import { useStudents } from "@/hooks/useStudents";
import { useInvoices } from "@/hooks/useInvoices";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  WalletCards, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Search,
  Receipt,
  Plus,
  ArrowDownCircle,
  Banknote,
  MoreVertical
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { AddInvoiceDialog } from "@/components/finance/AddInvoiceDialog";
import { formatDateSafe } from "@/lib/utils";

export default function FinancePage() {
  const { students, updateStudent, loading: studentsLoading } = useStudents();
  const { invoices, updateInvoice, deleteInvoice, loading: invoicesLoading } = useInvoices();
  const [searchQuery, setSearchQuery] = useState("");
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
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
    toast({ title: "Finance Status Updated", description: `Dossier status changed to ${nextStatus}.` });
  };

  const handleInvoiceStatus = async (id: string, status: any) => {
    await updateInvoice(id, { status });
    toast({ title: "Voucher Synchronized", description: `Invoice status updated to ${status}.` });
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || "Unknown Student";

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
            <WalletCards className="w-7 h-7 text-primary" />
            Financial Command Hub
          </h1>
          <p className="text-muted-foreground text-sm font-medium">Verify student bank balances and manage agency invoices.</p>
        </div>
        <Button onClick={() => setIsInvoiceDialogOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Generate Invoice
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search financial dossiers..." 
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="pof" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 overflow-x-auto scrollbar-hide">
          <TabsTrigger value="pof" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Proof of Funds Tracker</TabsTrigger>
          <TabsTrigger value="invoices" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Agency Invoices</TabsTrigger>
        </TabsList>

        <TabsContent value="pof" className="mt-0">
          <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="min-w-[180px] text-[10px] font-black uppercase tracking-widest">Student</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Required</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Current</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Deficit</TableHead>
                    <TableHead className="min-w-[150px] text-[10px] font-black uppercase tracking-widest">Compliance</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentsLoading ? (
                    <TableRow><TableCell colSpan={7} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredStudents.map((student) => {
                    const required = student.pofRequired || 0;
                    const current = student.pofCurrent || 0;
                    const deficit = Math.max(required - current, 0);
                    const progress = required > 0 ? Math.min(Math.round((current / required) * 100), 100) : 0;

                    return (
                      <TableRow key={student.id} className="hover:bg-slate-50/50 transition-colors">
                        <TableCell>
                          <p className="font-bold text-slate-900 truncate max-w-[150px]">{student.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase">{student.status}</p>
                        </TableCell>
                        <TableCell>
                          <Input type="number" defaultValue={student.pofRequired} className="h-8 w-24 text-xs font-bold" onBlur={(e) => handleUpdateFund(student.id, 'pofRequired', e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" defaultValue={student.pofCurrent} className="h-8 w-24 text-xs font-bold" onBlur={(e) => handleUpdateFund(student.id, 'pofCurrent', e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <span className={`text-xs font-black ${deficit > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {deficit > 0 ? `-${deficit.toLocaleString()}` : 'Cleared'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex justify-between text-[8px] font-black uppercase"><span className="text-slate-500">Coverage</span><span>{progress}%</span></div>
                            <Progress value={progress} className="h-1" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-[8px] font-black uppercase px-2 py-0.5 border-none ${student.pofStatus === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{student.pofStatus || 'Pending'}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase" onClick={() => handleToggleStatus(student.id, student.pofStatus)}>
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
        </TabsContent>

        <TabsContent value="invoices" className="mt-0">
          <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Voucher ID</TableHead>
                    <TableHead className="min-w-[150px] text-[10px] font-black uppercase tracking-widest">Student</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Type</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Amount</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Due Date</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoicesLoading ? (
                    <TableRow><TableCell colSpan={7} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : invoices.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="h-32 text-center text-slate-400 italic">No invoices recorded.</TableCell></TableRow>
                  ) : invoices.map((inv) => (
                    <TableRow key={inv.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-mono text-[10px] uppercase font-bold text-slate-400">{inv.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-bold text-slate-900 truncate max-w-[150px]">{getStudentName(inv.studentId)}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-[8px] font-black uppercase bg-slate-100">{inv.type}</Badge></TableCell>
                      <TableCell className="font-black text-slate-900">{inv.currency} {inv.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-[10px] font-medium">{formatDateSafe(inv.dueDate, 'MMM d, yyyy')}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[8px] font-black uppercase border-none ${inv.status === 'Paid' ? 'bg-green-100 text-green-700' : inv.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{inv.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {inv.status === 'Unpaid' && (
                            <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase text-green-600 hover:text-green-700" onClick={() => handleInvoiceStatus(inv.id, 'Paid')}>Mark Paid</Button>
                          )}
                          <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase text-red-600 hover:text-red-700" onClick={() => deleteInvoice(inv.id)}>Purge</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <AddInvoiceDialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen} />
    </div>
  );
}