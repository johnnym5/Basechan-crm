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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Plane, 
  FileCheck, 
  CreditCard, 
  Calendar,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  UserPlus
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { formatDateSafe } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConnectExistingDialog } from "@/components/layout/ConnectExistingDialog";
import Link from "next/link";

/**
 * Visa Tracker
 * Tracks immigration milestones for students in the final recruitment stages.
 * Optimized for testing phase with responsive adaptation.
 */
export default function VisaPage() {
  const { students, updateStudent, loading } = useStudents();
  const [searchQuery, setSearchQuery] = useState("");
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const { toast } = useToast();

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.email.toLowerCase().includes(searchQuery.toLowerCase());
    const isRelevant = ['Accepted', 'Enrolled'].includes(s.status) || s.casStatus || s.visaDecision;
    return matchesSearch && isRelevant;
  });

  const handleUpdateMilestone = async (studentId: string, field: string, value: any) => {
    await updateStudent(studentId, { [field]: value });
    toast({
      title: "Update Successful",
      description: `Visa field updated in registry.`,
    });
  };

  const getStatusBadge = (status: string | undefined) => {
    switch (status) {
      case 'Issued':
      case 'Paid':
      case 'Approved':
        return "bg-green-100 text-green-700 border-none";
      case 'Pending':
        return "bg-amber-100 text-amber-700 border-none";
      case 'Refused':
        return "bg-red-100 text-red-700 border-none";
      default:
        return "bg-slate-100 text-slate-500 border-none";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground flex items-center gap-3 uppercase">
            <Plane className="w-7 h-7 text-primary" />
            Visa Center
          </h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mt-1">Immigration Status and Appointments</p>
        </div>
        <Button onClick={() => setIsConnectOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-6 shadow-lg w-full sm:w-auto">
          <UserPlus className="w-4 h-4" /> Link Profile
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            placeholder="Search profiles..." 
            className="w-full pl-10 h-11 rounded-xl border-none bg-input text-foreground shadow-sm text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto relative">
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="min-w-[200px] text-[10px] font-black uppercase tracking-widest h-14">Student Name</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">CAS Status</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">IHS Payment</TableHead>
                <TableHead className="min-w-[150px] text-[10px] font-black uppercase tracking-widest h-14">Biometrics</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Decision</TableHead>
                <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredStudents.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-400 font-black uppercase text-[10px]">No active profiles found.</TableCell></TableRow>
              ) : filteredStudents.map((student) => (
                <TableRow key={student.id} className="hover:bg-muted/20 transition-colors">
                  <TableCell className="py-4">
                    <p className="font-black text-foreground uppercase text-xs truncate max-w-[180px]">{student.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[8px] font-black uppercase px-1.5 h-4 border-slate-200">{student.intake}</Badge>
                      <span className="text-[9px] font-bold text-muted-foreground uppercase truncate max-w-[100px]">{student.program}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select value={student.casStatus || 'Pending'} onValueChange={(val) => handleUpdateMilestone(student.id, 'casStatus', val)}>
                      <SelectTrigger className={`h-8 w-28 text-[9px] font-black uppercase ${getStatusBadge(student.casStatus)}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending" className="text-[9px] font-black uppercase">Pending</SelectItem>
                        <SelectItem value="Issued" className="text-[9px] font-black uppercase text-green-600">Issued</SelectItem>
                        <SelectItem value="N/A" className="text-[9px] font-black uppercase">N/A</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select value={student.ihsStatus || 'Pending'} onValueChange={(val) => handleUpdateMilestone(student.id, 'ihsStatus', val)}>
                      <SelectTrigger className={`h-8 w-28 text-[9px] font-black uppercase ${getStatusBadge(student.ihsStatus)}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending" className="text-[9px] font-black uppercase">Pending</SelectItem>
                        <SelectItem value="Paid" className="text-[9px] font-black uppercase text-green-600">Paid</SelectItem>
                        <SelectItem value="N/A" className="text-[9px] font-black uppercase">N/A</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="date" 
                      defaultValue={student.biometricsDate ? new Date(student.biometricsDate).toISOString().split('T')[0] : ''}
                      className="h-8 w-32 text-[10px] font-black uppercase"
                      onChange={(e) => handleUpdateMilestone(student.id, 'biometricsDate', new Date(e.target.value).getTime())}
                    />
                  </TableCell>
                  <TableCell>
                    <Select value={student.visaDecision || 'Pending'} onValueChange={(val) => handleUpdateMilestone(student.id, 'visaDecision', val)}>
                      <SelectTrigger className={`h-8 w-28 text-[9px] font-black uppercase ${getStatusBadge(student.visaDecision)}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending" className="text-[9px] font-black uppercase">Pending</SelectItem>
                        <SelectItem value="Approved" className="text-[9px] font-black uppercase text-green-600">Approved</SelectItem>
                        <SelectItem value="Refused" className="text-[9px] font-black uppercase text-red-600">Refused</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase hover:text-primary" asChild>
                      <Link href={`/dashboard/leads-management/profile/?id=${student.id}`}>Profile</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-primary/60 tracking-widest">CAS Clearance</p>
            <p className="text-2xl font-black text-foreground">
              {Math.round((filteredStudents.filter(s => s.casStatus === 'Issued').length / (filteredStudents.length || 1)) * 100)}%
            </p>
          </div>
        </div>
        <div className="p-6 bg-green-50 dark:bg-green-950/20 rounded-2xl border border-green-100 dark:border-green-900/30 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-green-600/60 tracking-widest">IHS Settled</p>
            <p className="text-2xl font-black text-foreground">
              {filteredStudents.filter(s => s.ihsStatus === 'Paid').length}
            </p>
          </div>
        </div>
        <div className="p-6 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-100 dark:border-amber-900/30 flex items-center gap-4 sm:col-span-2 lg:col-span-1">
          <div className="w-12 h-12 bg-[#D4AF37] rounded-xl flex items-center justify-center text-white shadow-lg shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-[#D4AF37]/60 tracking-widest">Upcoming Appts</p>
            <p className="text-2xl font-black text-foreground">
              {filteredStudents.filter(s => s.biometricsDate && s.biometricsDate >= Date.now()).length}
            </p>
          </div>
        </div>
      </div>

      <ConnectExistingDialog open={isConnectOpen} onOpenChange={setIsConnectOpen} />
    </div>
  );
}

