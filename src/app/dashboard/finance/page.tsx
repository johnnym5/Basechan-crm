"use client";

import { useStudents } from "@/hooks/useStudents";
import { useInvoices } from "@/hooks/useInvoices";
import { useCommissions } from "@/hooks/useCommissions";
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
  RefreshCw,
  Search,
  Plus,
  Receipt,
  Clock,
  ShieldCheck,
  Percent,
  TrendingUp,
  Landmark,
  FileCheck,
  CheckCircle2,
  Trash2
} from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { AddInvoiceDialog } from "@/components/finance/AddInvoiceDialog";
import { formatDateSafe } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import { ContextMenuItem, ContextMenuSeparator, ContextMenuLabel } from "@/components/ui/context-menu";
import Link from "next/link";

/**
 * Financial Management Hub
 * Terminal for revenue tracking, partner earnings, and student funds.
 */
export default function FinancePage() {
  const { students, updateStudent, loading: studentsLoading } = useStudents();
  const { invoices, updateInvoice, deleteInvoice, loading: invoicesLoading } = useInvoices();
  const { rules, records, updateRecordStatus, loading: commissionsLoading } = useCommissions();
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
    const pendingCommissions = records.filter(r => r.status === 'Pending').reduce((sum, r) => sum + r.amount, 0);
    const collectionRate = totalInvoiced > 0 ? Math.round((revenueCollected / totalInvoiced) * 100) : 0;

    return { totalInvoiced, revenueCollected, pendingCommissions, collectionRate };
  }, [invoices, records]);

  const handleUpdateFund = async (studentId: string, field: 'pofRequired' | 'pofCurrent', value: string) => {
    const numValue = parseFloat(value) || 0;
    await updateStudent(studentId, { [field]: numValue });
  };

  const handleToggleStatus = async (studentId: string, currentStatus: string | undefined) => {
    const nextStatus = currentStatus === 'Verified' ? 'Pending' : 'Verified';
    await updateStudent(studentId, { pofStatus: nextStatus as any });
    toast({ title: "Funds Verified", description: `Record updated to: ${nextStatus}.` });
  };

  const handleInvoiceStatus = async (id: string, status: any) => {
    await updateInvoice(id, { status });
    toast({ title: "Invoice Updated", description: `Status set to: ${status}.` });
  };

  const handleRecordAction = async (id: string, status: any) => {
    await updateRecordStatus({ id, status });
    toast({ title: "Payment Processed", description: `Commission updated to ${status}.` });
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || "Unknown Student";

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-foreground flex items-center gap-3">
            <WalletCards className="w-6 h-6 md:w-7 md:h-7 text-primary" />
            Financial Hub
          </h1>
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-widest mt-1">Manage revenue, student funds, and partner earnings</p>
        </div>
        <Button onClick={() => setIsInvoiceDialogOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 w-full sm:w-auto h-11">
          <Plus className="w-4 h-4" /> Create Invoice
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Revenue Collected", value: stats.revenueCollected, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-50" },
          { title: "Collection Rate", value: `${stats.collectionRate}%`, icon: ShieldCheck, color: "text-green-600", bg: "bg-green-50" },
          { title: "Pending Payouts", value: stats.pendingCommissions, icon: Landmark, color: "text-amber-500", bg: "bg-amber-50" },
          { title: "Total Invoiced", value: stats.totalInvoiced, icon: Receipt, color: "text-slate-600", bg: "bg-slate-50" },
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
              <div className={cn("h-1 w-full rounded-full mt-3 bg-muted")}>
                <div className={cn("h-full rounded-full", stat.bg.replace('bg-', 'bg-').replace('50', '500'))} style={{ width: i === 1 ? stat.value : '100%' }} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="pof" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="pof" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Student Funds</TabsTrigger>
          <TabsTrigger value="invoices" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Client Invoices</TabsTrigger>
          <TabsTrigger value="commmissions" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Partner Earnings</TabsTrigger>
          <TabsTrigger value="rules" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Partner Agreements</TabsTrigger>
        </TabsList>

        <TabsContent value="pof" className="mt-0">
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Student Profile</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Required Fund</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Current Balance</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Balance Gap</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentsLoading ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredStudents.map((student) => {
                    const deficit = Math.max((student.pofRequired || 0) - (student.pofCurrent || 0), 0);
                    return (
                      <ContextMenuActionWrapper
                        key={student.id}
                        as="tr"
                        className="hover:bg-muted/20 border-b last:border-0"
                        content={
                          <>
                            <ContextMenuLabel className="text-[10px] font-black uppercase">Funds Actions</ContextMenuLabel>
                            <ContextMenuItem onClick={() => handleToggleStatus(student.id, student.pofStatus)}>
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> {student.pofStatus === 'Verified' ? 'Revoke Verification' : 'Verify Balance'}
                            </ContextMenuItem>
                            <ContextMenuSeparator />
                            <ContextMenuItem asChild>
                              <Link href={`/dashboard/students/profile/?id=${student.id}`}>View Record</Link>
                            </ContextMenuItem>
                          </>
                        }
                      >
                        <TableCell>
                          <p className="font-black text-foreground truncate max-w-[150px] uppercase text-xs">{student.name}</p>
                          <p className="text-[9px] font-black text-muted-foreground uppercase">{student.branch}</p>
                        </TableCell>
                        <TableCell><Input type="number" defaultValue={student.pofRequired} className="h-8 w-24 text-xs font-black" onBlur={(e) => handleUpdateFund(student.id, 'pofRequired', e.target.value)} /></TableCell>
                        <TableCell><Input type="number" defaultValue={student.pofCurrent} className="h-8 w-24 text-xs font-black" onBlur={(e) => handleUpdateFund(student.id, 'pofCurrent', e.target.value)} /></TableCell>
                        <TableCell>
                          <Badge className={cn("text-[8px] font-black uppercase border-none", deficit > 0 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600")}>
                            {deficit > 0 ? `£${deficit.toLocaleString()} GAP` : "CLEARED"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className={cn("text-[8px] font-black uppercase border-none", student.pofStatus === 'Verified' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700")}>
                            {student.pofStatus || 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase hover:bg-primary hover:text-white" onClick={() => handleToggleStatus(student.id, student.pofStatus)}>
                            {student.pofStatus === 'Verified' ? 'Revoke' : 'Verify'}
                          </Button>
                        </TableCell>
                      </ContextMenuActionWrapper>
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
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Invoice ID</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Student</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Type</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Amount</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoicesLoading ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : invoices.map((inv) => (
                    <ContextMenuActionWrapper
                      key={inv.id}
                      as="tr"
                      className="hover:bg-muted/20 border-b last:border-0"
                      content={
                        <>
                          <ContextMenuLabel className="text-[10px] font-black uppercase">Invoice Management</ContextMenuLabel>
                          {inv.status !== 'Paid' && (
                            <ContextMenuItem onClick={() => handleInvoiceStatus(inv.id, 'Paid')}>
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Mark as Paid
                            </ContextMenuItem>
                          )}
                          <ContextMenuSeparator />
                          <ContextMenuItem className="text-destructive" onClick={() => deleteInvoice(inv.id)}>
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Invoice
                          </ContextMenuItem>
                        </>
                      }
                    >
                      <TableCell className="font-mono text-[9px] font-black text-muted-foreground uppercase">{inv.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-black text-foreground uppercase text-xs">{getStudentName(inv.studentId)}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-[8px] font-black uppercase">{inv.type}</Badge></TableCell>
                      <TableCell className="font-black text-foreground">{inv.currency} {inv.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={cn("text-[8px] font-black uppercase border-none", inv.status === 'Paid' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700")}>
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {inv.status === 'Unpaid' && (
                            <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase text-green-600 hover:bg-green-600 hover:text-white" onClick={() => handleInvoiceStatus(inv.id, 'Paid')}>Mark Paid</Button>
                          )}
                          <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase text-red-600 hover:bg-red-600 hover:text-white" onClick={() => deleteInvoice(inv.id)}>Delete</Button>
                        </div>
                      </TableCell>
                    </ContextMenuActionWrapper>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="commmissions" className="mt-0">
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Partner ID</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Student</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Amount</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Generated</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissionsLoading ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : records.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center text-[10px] font-black uppercase text-muted-foreground">No earnings recorded.</TableCell></TableRow>
                  ) : records.map((rec) => (
                    <TableRow key={rec.id} className="hover:bg-muted/20 border-b last:border-0">
                      <TableCell className="font-black text-slate-900 uppercase text-xs">ID: {rec.agentId.slice(0, 8)}</TableCell>
                      <TableCell className="font-bold text-slate-600 uppercase text-xs">{getStudentName(rec.studentId)}</TableCell>
                      <TableCell className="font-black text-slate-900">£{rec.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-[9px] font-black text-muted-foreground uppercase">{formatDateSafe(rec.createdAt, 'MMM d, yyyy')}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={cn("text-[8px] font-black uppercase border-none", 
                          rec.status === 'Paid' ? "bg-green-100 text-green-700" : 
                          rec.status === 'Approved' ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700")}>
                          {rec.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {rec.status === 'Pending' && <Button size="sm" className="h-7 text-[8px] font-black uppercase bg-blue-600 hover:bg-blue-700" onClick={() => handleRecordAction(rec.id, 'Approved')}>Approve</Button>}
                          {rec.status === 'Approved' && <Button size="sm" className="h-7 text-[8px] font-black uppercase bg-green-600 hover:bg-green-700" onClick={() => handleRecordAction(rec.id, 'Paid')}>Send Payout</Button>}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="rules" className="mt-0">
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b bg-muted/10 flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Partner Commission Agreements</h3>
              <Button size="sm" variant="outline" className="h-8 gap-2 text-[9px] font-black uppercase border-slate-200">
                <Plus className="w-3 h-3" /> New Agreement
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {rules.length === 0 ? (
                <div className="col-span-full py-12 text-center border-2 border-dashed rounded-xl">
                  <Percent className="w-10 h-10 mx-auto text-slate-100 mb-3" />
                  <p className="text-[10px] font-black uppercase text-slate-400">No active agreements.</p>
                </div>
              ) : rules.map(rule => (
                <Card key={rule.id} className="border-slate-100 shadow-sm hover:shadow-md transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-black uppercase text-primary tracking-widest">{rule.agentTier} Tier</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Yield Type</span>
                      <span className="text-[10px] font-black uppercase">{rule.commissionType}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Amount</span>
                      <span className="text-lg font-black text-slate-900">{rule.commissionType === 'Percentage' ? `${rule.amount}%` : `£${rule.amount}`}</span>
                    </div>
                    <div className="pt-3 border-t border-dashed">
                      <p className="text-[9px] text-slate-500 italic font-medium leading-relaxed">"{rule.conditions}"</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <AddInvoiceDialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen} />
    </div>
  );
}
