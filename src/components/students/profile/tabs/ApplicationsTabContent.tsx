
"use client";

import { useState } from "react";
import { Application, Student } from "@/lib/types";
import { useStudents } from "@/hooks/useStudents";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Clock,
  History,
  Loader2
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ApplicationsTabContentProps {
  student: Student;
}

export function ApplicationsTabContent({ student }: ApplicationsTabContentProps) {
  const { updateStudent } = useStudents();
  const { institutes: schools } = useInstitutes();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [newSchoolId, setNewSchoolId] = useState("");
  const [newProgram, setNewProgram] = useState("");

  const selectedSchool = schools.find(s => s.id === newSchoolId);
  const applications = student.applications || [];

  const handleAddApplication = async () => {
    if (!newSchoolId || !newProgram) return;
    setLoading(true);
    try {
      const university = schools.find(s => s.id === newSchoolId)?.name || "Unknown";
      const newApp: Application = {
        id: crypto.randomUUID(),
        schoolId: newSchoolId,
        university,
        program: newProgram,
        status: 'Pending',
        updatedAt: Date.now()
      };

      await updateStudent(student.id, {
        applications: [...applications, newApp]
      });

      setIsAdding(false);
      setNewSchoolId("");
      setNewProgram("");
      toast({ title: "Application Registered", description: `Transmission path to ${university} initialized.` });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (appId: string, status: Application['status']) => {
    const updated = applications.map(app => 
      app.id === appId ? { ...app, status, updatedAt: Date.now() } : app
    );
    await updateStudent(student.id, { applications: updated });
    toast({ title: "Status Protocol Updated", description: "Application stage synchronized." });
  };

  const handleDelete = async (appId: string) => {
    if (!confirm("Decommission this application path?")) return;
    const updated = applications.filter(app => app.id !== appId);
    await updateStudent(student.id, { applications: updated });
    toast({ variant: "destructive", title: "Path Decommissioned", description: "Application record removed." });
  };

  const getStatusColor = (status: Application['status']) => {
    switch (status) {
      case 'Unconditional Offer': return 'bg-green-100 text-green-700 border-green-200';
      case 'Conditional Offer': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
      case 'Withdrawn': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'CAS Issued': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-amber-100 text-amber-700 border-amber-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">University Application Tracker</h3>
          <p className="text-[10px] text-muted-foreground font-bold uppercase mt-0.5">Manage simultaneous academic paths and offer statuses.</p>
        </div>
        {!isAdding && (
          <Button size="sm" onClick={() => setIsAdding(true)} className="gap-2 font-bold uppercase text-[10px] tracking-widest h-9 shadow-sm">
            <Plus className="w-3.5 h-3.5" /> New Application
          </Button>
        )}
      </div>

      {isAdding && (
        <Card className="border-dashed border-primary/30 bg-primary/5 animate-in fade-in slide-in-from-top-2">
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target University</p>
                <Select onValueChange={setNewSchoolId} value={newSchoolId}>
                  <SelectTrigger className="bg-white h-10"><SelectValue placeholder="Select Institution" /></SelectTrigger>
                  <SelectContent>
                    {schools.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Programme</p>
                <Select onValueChange={setNewProgram} value={newProgram} disabled={!newSchoolId}>
                  <SelectTrigger className="bg-white h-10"><SelectValue placeholder="Select Course" /></SelectTrigger>
                  <SelectContent>
                    {selectedSchool?.programmes.map(p => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)} className="text-[10px] font-bold uppercase h-9">Abort</Button>
              <Button size="sm" onClick={handleAddApplication} disabled={!newSchoolId || !newProgram || loading} className="text-[10px] font-black uppercase tracking-widest h-9 px-6">
                {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Register Path"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {applications.length === 0 ? (
          <div className="py-16 text-center border-2 border-dashed rounded-2xl bg-slate-50/50">
            <Building2 className="w-10 h-10 mx-auto text-slate-200 mb-3" />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No simultaneous paths identified.</p>
            <p className="text-[9px] text-slate-300 uppercase font-bold mt-1">Initialize an application to begin tracking.</p>
          </div>
        ) : (
          applications.map(app => (
            <div key={app.id} className="p-4 bg-white border rounded-xl shadow-sm hover:shadow-md transition-all group">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-slate-50 border flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
                    <Building2 className="w-5.5 h-5.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-900 leading-none mb-1 uppercase truncate">{app.university}</p>
                    <p className="text-[11px] font-bold text-slate-500 truncate">{app.program}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Select value={app.status} onValueChange={(val: any) => handleUpdateStatus(app.id, val)}>
                    <SelectTrigger className={cn("h-8 w-40 text-[9px] font-black uppercase border-none focus:ring-0", getStatusColor(app.status))}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending" className="text-[9px] font-black uppercase">Pending</SelectItem>
                      <SelectItem value="Submitted" className="text-[9px] font-black uppercase">Submitted</SelectItem>
                      <SelectItem value="Under Review" className="text-[9px] font-black uppercase">Under Review</SelectItem>
                      <SelectItem value="Conditional Offer" className="text-[9px] font-black uppercase text-blue-600">Conditional Offer</SelectItem>
                      <SelectItem value="Unconditional Offer" className="text-[9px] font-black uppercase text-green-600">Unconditional Offer</SelectItem>
                      <SelectItem value="CAS Issued" className="text-[9px] font-black uppercase text-purple-600">CAS Issued</SelectItem>
                      <SelectItem value="Rejected" className="text-[9px] font-black uppercase text-red-600">Rejected</SelectItem>
                      <SelectItem value="Withdrawn" className="text-[9px] font-black uppercase text-slate-500">Withdrawn</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all" onClick={() => handleDelete(app.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
