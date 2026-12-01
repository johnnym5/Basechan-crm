"use client";

import { useAuth } from "@/context/AuthContext";
import { useCommissions } from "@/hooks/useCommissions";
import { useStudents } from "@/hooks/useStudents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Landmark, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Receipt,
  Search,
  WalletCards,
  RefreshCw,
  Info
} from "lucide-react";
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
import { useState, useMemo } from "react";
import { formatDateSafe, cn } from "@/lib/utils";

/**
 * Partner Commission Terminal
 * Transparent payout ledger for authorized Recruitment Partners.
 */
export default function AgentCommissionsPage() {
  const { trustedIdentity } = useAuth();
  const { records, loading: commissionsLoading } = useCommissions(trustedIdentity?.role === 'agent' || trustedIdentity?.role === 'sub-agent' ? trustedIdentity.uid : undefined);
  const { students } = useStudents();
  const [searchQuery, setSearchQuery] = useState("");

  const stats = useMemo(() => {
    const totalEarned = records.reduce((sum, r) => sum + r.amount, 0);
    const totalPaid = records.filter(r => r.status === 'Paid').reduce((sum, r) => sum + r.amount, 0);
    const pending = records.filter(r => r.status === 'Pending' || r.status === 'Approved').reduce((sum, r) => sum + r.amount, 0);
    return { totalEarned, totalPaid, pending };
  }, [records]);

  const filteredRecords = records.filter(r => {
    const student = students.find(s => s.id === r.studentId);
    return student?.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || "Unknown Student";

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Landmark className="w-8 h-8 text-primary" />
            Partner Yield Ledger
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm font-bold uppercase tracking-widest mt-1">Authorized tracking of recruitment payouts and transmission vouchers.</p>
        </div>
        <Badge variant="outline" className="w-fit bg-primary/5 text-primary border-primary/20 py-1.5 px-4 gap-2">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-[10px] font-black uppercase tracking-widest">Real-time Payout Stream</span>
        </Badge>
      </div>

      {/* Financial Telemetry Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { title: "Accumulated Yield", value: stats.totalEarned, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-50" },
          { title: "Transmitted Payouts", value: stats.totalPaid, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
          { title: "Pending Settlement", value: stats.pending, icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-xl overflow-hidden group">
            <div className={cn("h-1.5", stat.color.replace('text-', 'bg-'))}></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 bg-muted/5">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", stat.color)} />
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-3xl font-black text-slate-900">£{stat.value.toLocaleString()}</div>
              <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Registry Balance Record</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-2xl bg-card overflow-hidden">
        <div className="h-1 bg-primary/20"></div>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Filter by student Profile..." 
                className="pl-12 h-12 bg-muted/30 border-none font-bold text-sm rounded-xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex gap-3 max-w-md">
              <Info className="w-5 h-5 text-blue-600 shrink-0" />
              <p className="text-[9px] text-blue-700 font-bold uppercase leading-relaxed">
                Payouts are transmitted following the student's successful enrollment and tuition verification. Vouchers reflect the current registry protocol.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Profile Association</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Calculated Yield</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Initialized</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Transmission Ref</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commissionsLoading ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredRecords.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-400 font-black uppercase text-[10px]">No commission entries identified.</TableCell></TableRow>
              ) : filteredRecords.map((rec) => (
                <TableRow key={rec.id} className="hover:bg-muted/20 transition-all border-b last:border-0 group">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <WalletCards className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 uppercase">{getStudentName(rec.studentId)}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Profile ID: {rec.studentId.slice(0, 8)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-black text-slate-900 leading-none">£{rec.amount.toLocaleString()}</div>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Authorized Magnitude</p>
                  </TableCell>
                  <TableCell>
                    <div className="text-[10px] font-black text-slate-600 uppercase">{formatDateSafe(rec.createdAt, 'MMM d, yyyy')}</div>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">{formatDateSafe(rec.createdAt, 'HH:mm')} PROTOCOL</p>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className={cn(
                      "text-[8px] font-black uppercase border-none px-2",
                      rec.status === 'Paid' ? "bg-green-100 text-green-700" : 
                      rec.status === 'Approved' ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {rec.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="font-mono text-[10px] font-black text-slate-400 uppercase">{rec.payoutReference || 'WAITING TRANSMISSION'}</div>
                    {rec.paidAt && <p className="text-[8px] font-bold text-green-600 uppercase mt-1">SENT {formatDateSafe(rec.paidAt, 'MMM d')}</p>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
