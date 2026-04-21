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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  WalletCards, 
  RefreshCw,
  Plus,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Landmark,
  CheckCircle2,
  Trash2,
  UserPlus,
  Banknote,
  ArrowRight
} from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { AddInvoiceDialog } from "@/components/finance/AddInvoiceDialog";
import { ConnectExistingDialog } from "@/components/layout/ConnectExistingDialog";
import { ServicesSelector } from "@/components/finance/ServicesSelector";
import { formatDateSafe } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import { ContextMenuItem, ContextMenuSeparator, ContextMenuLabel } from "@/components/ui/context-menu";
import Link from "next/link";
import { financeService } from "@/services/firebase/financeService";

/**
 * Financial Management Hub
 * Terminal for revenue tracking, partner earnings, and student funds.
 * Optimized for testing phase with responsive adaptation.
 */
export default function FinancePage() {
  const { students, updateStudent, loading: studentsLoading } = useStudents();
  const { invoices, updateInvoice, deleteInvoice, loading: invoicesLoading, refresh: refreshInvoices } = useInvoices();
  const { rules, records, updateRecordStatus, loading: commissionsLoading } = useCommissions();
  const [searchQuery, setSearchQuery] = useState("");
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const { toast } = useToast();

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = useMemo(() => {
    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const revenueCollected = invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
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
    toast({ title: "Voucher Updated", description: `Status set to: ${status}.` });
  };

  const handleRecordPayment = async (id: string) => {
    const amount = prompt("Enter payment amount to record:");
    if (!amount) return;
    const num = parseFloat(amount);
    if (isNaN(num)) return;

    try {
      await financeService.recordPayment(id, num);
      await refreshInvoices();
      toast({ title: "Payment Saved", description: `Settlement of ${num} processed successfully.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Registry Error", description: "Could not record payment." });
    }
  };

  const handleRecordAction = async (id: string, status: any) => {
    await updateRecordStatus({ id, status });
    toast({ title: "Payout Processed", description: `Commission updated to ${status}.` });
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || "Unknown Student";

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-foreground flex items-center gap-3 uppercase">
            <WalletCards className="w-6 h-6 md:w-7 md:h-7 text-primary" />
            Financial Hub
          </h1>
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-widest mt-1">Revenue, Payouts, and Fund Status</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <Button variant="outline" onClick={() => setIsConnectOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-6 border-border bg-input flex-1 sm:flex-none">
            <UserPlus className="w-4 h-4" /> Link Profile
          </Button>
          <Button onClick={() => setIsInvoiceDialogOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg h-11 px-6 flex-1 sm:flex-none">
            <Plus className="w-4 h-4" /> New Voucher
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Revenue Collected", value: stats.revenueCollected, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-50" },
          { title: "Collection Rate", value: `${stats.collectionRate}%`, icon: ShieldCheck, color: "text-green-600", bg: "bg-green-50" },
          { title: "Pending Payouts", value: stats.pendingCommissions, icon: Landmark, color: "text-amber-500", bg: "bg-amber-50" },
          { title: "Total Vouchers", value: stats.totalInvoiced, icon: Receipt, color: "text-slate-600", bg: "bg-slate-50" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 bg-muted/10">
              <CardTitle className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={cn("w-4 h-4", stat.color)} />
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-lg md:text-xl font-black text-foreground">
                {typeof stat.value === 'number' ? `£${stat.value.toLocaleString()}` : stat.value}
              </div>
              <div className={cn("h-1 w-full rounded-full mt-3 bg-muted")}>
                <div className={cn("h-full rounded-full", stat.color.replace('text-', 'bg-'))} style={{ width: i === 1 ? stat.value : '100%' }} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ServicesSelector />

      <Tabs defaultValue="invoices" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="invoices" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Voucher Registry</TabsTrigger>
          <TabsTrigger value="pof" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Fund Status</TabsTrigger>
          <TabsTrigger value="commmissions" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Partner Earnings</TabsTrigger>
          <TabsTrigger value="rules" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Agreements</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices" className="mt-0">
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Voucher ID</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Student Profile</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Type</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Total Amount</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Paid</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoicesLoading ? (
                    <TableRow><TableCell colSpan={7} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : invoices.map((inv) => (
                    <ContextMenuActionWrapper
                      key={inv.id}
                      as="tr"
                      className="hover:bg-muted/20 border-b last:border-0"
                      content={
                        <>
                          <ContextMenuLabel className="text-[10px] font-black uppercase">Voucher Control</ContextMenuLabel>
                          <ContextMenuItem onClick={() => handleRecordPayment(inv.id)}>
                            <Banknote className="w-3.5 h-3.5 mr-2" /> Record Payment
                          </ContextMenuItem>
                          {inv.status !== 'Paid' && (
                            <ContextMenuItem onClick={() => handleInvoiceStatus(inv.id, 'Paid')}>
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Force Mark Paid
                            </ContextMenuItem>
                          )}
                          <ContextMenuSeparator />
                          <ContextMenuItem className="text-destructive" onClick={() => deleteInvoice(inv.id)}>
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Voucher
                          </ContextMenuItem>
                        </>
                      }
                    >
                      <TableCell className="font-mono text-[9px] font-black text-muted-foreground uppercase">{inv.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-black text-foreground uppercase text-xs">{getStudentName(inv.studentId)}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-[8px] font-black uppercase">{inv.type}</Badge></TableCell>
                      <TableCell className="font-black text-foreground">{inv.currency} {inv.amount.toLocaleString()}</TableCell>
                      <TableCell className="font-black text-green-600">{inv.currency} {(inv.paidAmount || 0).toLocaleString()}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={cn(
                          "text-[8px] font-black uppercase border-none px-2", 
                          inv.status === 'Paid' ? "bg-green-100 text-green-700" : 
                          inv.status === 'Partial' ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"
                        )}>
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase gap-1" onClick={() => handleRecordPayment(inv.id)}>
                          <Plus className="w-3 h-3" /> Save
                        </Button>
                      </TableCell>
                    </ContextMenuActionWrapper>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="pof" className="mt-0">
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Student Profile</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Required Fund</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Current Balance</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Shortfall</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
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
                              <Link href={`/dashboard/students/profile/?id=${student.id}`}>View Profile</Link>
                            </ContextMenuItem>
                          </>
                        }
                      >
                        <TableCell>
                          <p className="font-black text-foreground truncate max-w-[150px] uppercase text-xs">{student.name}</p>
                          <p className="text-[9px] font-black text-muted-foreground uppercase">{student.branch}</p>
                        </TableCell>
                        <TableCell><Input type="number" defaultValue={student.pofRequired} className="h-8 w-24 text-xs font-black bg-input border-none" onBlur={(e) => handleUpdateFund(student.id, 'pofRequired', e.target.value)} /></TableCell>
                        <TableCell><Input type="number" defaultValue={student.pofCurrent} className="h-8 w-24 text-xs font-black bg-input border-none" onBlur={(e) => handleUpdateFund(student.id, 'pofCurrent', e.target.value)} /></TableCell>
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

        <TabsContent value="commmissions" className="mt-0">
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Partner ID</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Student</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Amount</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Created</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissionsLoading ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : records.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center text-[10px] font-black uppercase text-muted-foreground">No records identified.</TableCell></TableRow>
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
                          {rec.status === 'Approved' && <Button size="sm" className="h-7 text-[8px] font-black uppercase bg-green-600 hover:bg-green-700" onClick={() => handleRecordAction(rec.id, 'Paid')}>Payout</Button>}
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
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rules.map(rule => (
                <Card key={rule.id} className="border-slate-100 shadow-sm bg-input">
                  <CardHeader className="pb-2"><CardTitle className="text-xs font-black uppercase text-primary">{rule.agentTier} Tier</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-[10px] font-black uppercase text-slate-400">Yield: {rule.commissionType} • {rule.amount}%</p>
                    <p className="text-[9px] text-slate-500 italic leading-tight">"{rule.conditions}"</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <AddInvoiceDialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen} />
      <ConnectExistingDialog open={isConnectOpen} onOpenChange={setIsConnectOpen} />
    </div>
  );
}
