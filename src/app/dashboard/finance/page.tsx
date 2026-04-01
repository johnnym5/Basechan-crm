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
  RefreshCw,
  Search,
  Plus,
  ArrowDownCircle,
  Banknote,
  Receipt,
  ArrowUpCircle,
  Clock,
  ShieldCheck
} from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { AddInvoiceDialog } from "@/components/finance/AddInvoiceDialog";
import { formatDateSafe } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Financial Command Hub
 * Professional terminal for Deficit Indexing and Revenue Telemetry.
 * Optimized for mobile-first clinical operations.
 */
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

  const stats = useMemo(() => {
    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const revenueCollected = invoices.filter(i => i.status === 'Paid').reduce((sum, inv) => sum + inv.amount, 0);
    const pendingAmount = invoices.filter(i => i.status === 'Unpaid').reduce((sum, inv) => sum + inv.amount, 0);
    const collectionRate = totalInvoiced > 0 ? Math.round((revenueCollected / totalInvoiced) * 100) : 0;

    return { totalInvoiced, revenueCollected, pendingAmount, collectionRate };
  }, [invoices]);

  const handleUpdateFund = async (studentId: string, field: 'pofRequired' | 'pofCurrent', value: string) => {
    const numValue = parseFloat(value) || 0;
    await updateStudent(studentId, { [field]: numValue });
  };

  const handleToggleStatus = async (studentId: string, currentStatus: string | undefined) => {
    const nextStatus = currentStatus === 'Verified' ? 'Pending' : 'Verified';
    await updateStudent(studentId, { pofStatus: nextStatus as any });
    toast({ 
      title: "Compliance Status Updated", 
      description: `Dossier status transitioned to ${nextStatus}.` 
    });
  };

  const handleInvoiceStatus = async (id: string, status: any) => {
    await updateInvoice(id, { status });
    toast({ title: "Voucher Synchronized", description: `Invoice status updated to ${status}.` });
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || "Unknown Student";

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-foreground flex items-center gap-3">
            <WalletCards className="w-6 h-6 md:w-7 md:h-7 text-primary" />
            Financial Command Hub
          </h1>
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-widest mt-1">Proof of Funds Tracker & Deficit Indexing Protocol</p>
        </div>
        <Button onClick={() => setIsInvoiceDialogOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 w-full sm:w-auto h-11">
          <Plus className="w-4 h-4" /> Generate Invoice
        </Button>
      </div>

      {/* Revenue Telemetry Node */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Total Invoiced", value: stats.totalInvoiced, icon: Receipt, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
          { title: "Revenue Collected", value: stats.revenueCollected, icon: ArrowUpCircle, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
          { title: "Pending Vouchers", value: stats.pendingAmount, icon: Clock, color: "text-amber-500", bg: "bg-amber-900/20" },
          { title: "Collection Rate", value: `${stats.collectionRate}%`, icon: ShieldCheck, color: "text-primary", bg: "bg-primary/5" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 bg-muted/10">
              <CardTitle className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={cn("w-4 h-4", stat.color)} />
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-lg md:text-xl font-black text-foreground">
                {typeof stat.value === 'number' ? `£${stat.value.toLocaleString()}` : stat.value}
              </div>
              <div className={cn("h-1 w-full rounded-full mt-3", stat.bg)}>
                <div className={cn("h-full rounded-full", stat.color.replace('text-', 'bg-'))} style={{ width: i === 3 ? stat.value : '100%' }} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search financial dossiers..." 
            className="pl-10 h-11 bg-card border-border"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="pof" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="pof" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">POF Deficit Indexing</TabsTrigger>
          <TabsTrigger value="invoices" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Agency Vouchers</TabsTrigger>
        </TabsList>

        <TabsContent value="pof" className="mt-0">
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="min-w-[180px] text-[10px] font-black uppercase tracking-widest">Student Dossier</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Required Fund</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Current Balance</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Gap / Deficit</TableHead>
                    <TableHead className="min-w-[150px] text-[10px] font-black uppercase tracking-widest">Compliance Pulse</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentsLoading ? (
                    <TableRow><TableCell colSpan={7} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredStudents.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground italic">No dossiers identified.</TableCell></TableRow>
                  ) : filteredStudents.map((student) => {
                    const required = student.pofRequired || 0;
                    const current = student.pofCurrent || 0;
                    const deficit = Math.max(required - current, 0);
                    const progress = required > 0 ? Math.min(Math.round((current / required) * 100), 100) : 0;

                    return (
                      <TableRow key={student.id} className="hover:bg-muted/20 transition-colors border-b last:border-0">
                        <TableCell>
                          <p className="font-black text-foreground truncate max-w-[150px]">{student.name}</p>
                          <p className="text-[9px] font-black text-muted-foreground uppercase">{student.status}</p>
                        </TableCell>
                        <TableCell>
                          <Input type="number" defaultValue={student.pofRequired} className="h-8 w-24 text-xs font-black bg-background border-border" onBlur={(e) => handleUpdateFund(student.id, 'pofRequired', e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" defaultValue={student.pofCurrent} className="h-8 w-24 text-xs font-black bg-background border-border" onBlur={(e) => handleUpdateFund(student.id, 'pofCurrent', e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <div className={cn(
                            "text-xs font-black px-2 py-1 rounded-lg w-fit",
                            deficit > 0 ? 'bg-red-500/10 text-red-600' : 'bg-green-500/10 text-green-600'
                          )}>
                            {deficit > 0 ? `-${deficit.toLocaleString()}` : 'CLEARED'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex justify-between text-[8px] font-black uppercase"><span className="text-muted-foreground">Coverage</span><span>{progress}%</span></div>
                            <Progress value={progress} className="h-1.5" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn(
                            "text-[8px] font-black uppercase px-2 py-0.5 border-none",
                            student.pofStatus === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          )}>
                            {student.pofStatus || 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase hover:bg-primary hover:text-white" onClick={() => handleToggleStatus(student.id, student.pofStatus)}>
                            {student.pofStatus === 'Verified' ? 'Revoke' : 'Verify Node'}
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
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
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
                    <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground font-black uppercase text-[10px]">No transmission vouchers recorded.</TableCell></TableRow>
                  ) : invoices.map((inv) => (
                    <TableRow key={inv.id} className="hover:bg-muted/20 border-b last:border-0">
                      <TableCell className="font-mono text-[10px] uppercase font-black text-muted-foreground">{inv.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-black text-foreground truncate max-w-[150px]">{getStudentName(inv.studentId)}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-[8px] font-black uppercase bg-muted">{inv.type}</Badge></TableCell>
                      <TableCell className="font-black text-foreground">{inv.currency} {inv.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-[10px] font-black uppercase text-muted-foreground">{formatDateSafe(inv.dueDate, 'MMM d, yyyy')}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn(
                          "text-[8px] font-black uppercase border-none",
                          inv.status === 'Paid' ? 'bg-green-100 text-green-700' : inv.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                        )}>
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {inv.status === 'Unpaid' && (
                            <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase text-green-600 hover:bg-green-600 hover:text-white" onClick={() => handleInvoiceStatus(inv.id, 'Paid')}>Mark Paid</Button>
                          )}
                          <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase text-red-600 hover:bg-red-600 hover:text-white" onClick={() => deleteInvoice(inv.id)}>Purge</Button>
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
