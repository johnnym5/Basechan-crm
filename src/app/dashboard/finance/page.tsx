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
  Banknote
} from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { AddInvoiceDialog } from "@/components/finance/AddInvoiceDialog";
import { ConnectExistingDialog } from "@/components/layout/ConnectExistingDialog";
import { RecordPaymentDialog } from "@/components/finance/RecordPaymentDialog";
import { formatDateSafe, cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import { ContextMenuItem, ContextMenuSeparator, ContextMenuLabel } from "@/components/ui/context-menu";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { StudentPaymentsWorkspace } from "@/components/student-portal/StudentPaymentsWorkspace";
import { canCreateInvoice, canDeleteInvoice, canUpdateInvoice } from "@/lib/security/invoice-access";
import type { Invoice } from "@/lib/types";

/**
 * Financial Management Hub
 * Terminal for revenue tracking, partner earnings, and student funds.
 */
function StaffFinanceWorkspace() {
  const { students, updateStudent, loading: studentsLoading } = useStudents();
  const { invoices, deleteInvoice, loading: invoicesLoading, refresh: refreshInvoices } = useInvoices();
  const { rules, records, updateRecordStatus, loading: commissionsLoading } = useCommissions();
  const [searchQuery, setSearchQuery] = useState("");
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const { toast } = useToast();
  const { isAdmin, trustedIdentity } = useAuth();
  const canCreate = !!trustedIdentity && students.length > 0 && canCreateInvoice(trustedIdentity);

  const filteredStudents = students.filter(s => 
    (s.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = useMemo(() => {
    const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);
    const revenueCollected = invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
    const pendingCommissions = records.filter(r => r.status === 'Pending').reduce((sum, r) => sum + (r.amount || 0), 0);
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

  const handleRecordPayment = (invoice: Invoice) => setPaymentInvoice(invoice);

  const handleRecordAction = async (id: string, status: any) => {
    try {
      await updateRecordStatus({ id, status });
      toast({ title: status === 'Approved' ? "Commission approved" : "Payout marked paid", description: `Commission updated to ${status}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Commission not updated", description: error instanceof Error ? error.message : "Check your access and try again." });
    }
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
          {isAdmin && <Button variant="outline" onClick={() => setIsConnectOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-6 border-border bg-input flex-1 sm:flex-none">
            <UserPlus className="w-4 h-4" /> Link Profile
          </Button>}
          {canCreate && <Button onClick={() => setIsInvoiceDialogOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg h-11 px-6 flex-1 sm:flex-none">
            <Plus className="w-4 h-4" /> New Voucher
          </Button>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Revenue Collected", value: stats.revenueCollected, icon: TrendingUp, color: "text-blue-600" },
          { title: "Collection Rate", value: `${stats.collectionRate}%`, icon: ShieldCheck, color: "text-green-600" },
          { title: "Pending Payouts", value: stats.pendingCommissions, icon: Landmark, color: "text-amber-500" },
          { title: "Total Vouchers", value: stats.totalInvoiced, icon: Receipt, color: "text-slate-600" },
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

      <Tabs defaultValue="invoices" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-4 sm:gap-8 mb-6 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="invoices" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Voucher Registry</TabsTrigger>
          <TabsTrigger value="pof" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Fund Status</TabsTrigger>
          <TabsTrigger value="commmissions" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Partner Earnings</TabsTrigger>
          <TabsTrigger value="rules" className="border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">Agreements</TabsTrigger>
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
                          {trustedIdentity && canUpdateInvoice(inv, trustedIdentity) && <ContextMenuItem onClick={() => handleRecordPayment(inv)}>
                            <Banknote className="w-3.5 h-3.5 mr-2" /> Record Payment
                          </ContextMenuItem>}
                          {trustedIdentity && canDeleteInvoice(inv, trustedIdentity) && <>
                          <ContextMenuSeparator />
                          <ContextMenuItem className="text-destructive" onClick={() => void deleteInvoice(inv.id)}>
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Voucher
                          </ContextMenuItem>
                          </>}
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
                        {trustedIdentity && canUpdateInvoice(inv, trustedIdentity) && <Button size="sm" variant="ghost" className="h-7 text-[8px] font-black uppercase gap-1" onClick={() => handleRecordPayment(inv)}>
                          <Plus className="w-3 h-3" /> Save
                        </Button>}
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
                              <Link href={`/dashboard/leads-management/profile/?id=${student.id}`}>View Profile</Link>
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
                    <TableHead className="text-[10px) font-black uppercase tracking-widest h-14">Partner ID</TableHead>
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
                      <TableCell className="font-black text-slate-900 uppercase text-xs">ID: {rec.agentId?.slice(0, 8)}</TableCell>
                      <TableCell className="font-bold text-slate-600 uppercase text-xs">{getStudentName(rec.studentId)}</TableCell>
                      <TableCell className="font-black text-slate-900">£{rec.amount?.toLocaleString()}</TableCell>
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

      {canCreate && <AddInvoiceDialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen} />}
      <ConnectExistingDialog open={isConnectOpen} onOpenChange={setIsConnectOpen} />
      <RecordPaymentDialog
        invoice={paymentInvoice}
        onOpenChange={(open) => { if (!open) setPaymentInvoice(null); }}
        onSaved={async () => { await refreshInvoices(); }}
      />
    </div>
  );
}

export default function FinancePage() {
  const { trustedIdentity } = useAuth();
  const { students, loading } = useStudents();
  const portalIdentity = trustedIdentity?.role === 'student' || trustedIdentity?.role === 'parent';
  const linkedStudents = useMemo(() => students.filter((record) => trustedIdentity?.role === 'student'
    ? record.userId === trustedIdentity.uid
    : trustedIdentity?.role === 'parent' && record.parentId === trustedIdentity.uid), [students, trustedIdentity]);

  if (!portalIdentity && trustedIdentity && canCreateInvoice(trustedIdentity)) return <StaffFinanceWorkspace />;
  if (!portalIdentity) return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><WalletCards className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Finance access required</h1><p className="mt-2 text-sm text-slate-600">This workspace is available to finance staff and linked student or parent accounts.</p></div>;
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">Loading your payment records…</div>;
  if (linkedStudents.length === 0) return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><WalletCards className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Student profile not linked</h1><p className="mt-2 text-sm text-slate-600">Your account is not linked to a student record yet. Please contact your adviser.</p></div>;
  return <StudentPaymentsWorkspace students={linkedStudents} />;
}

