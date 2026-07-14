
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLeads } from "@/hooks/useLeads";
import { useStudents } from "@/hooks/useStudents";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Lead } from "@/lib/types";
import { useState } from "react";
import { Target, Loader2, GraduationCap, ShieldCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export function ConvertLeadDialog({ lead, open, onOpenChange }: { lead: Lead | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { updateLead, deleteLead } = useLeads();
  const { addStudent } = useStudents();
  const { institutes: schools } = useInstitutes();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [schoolId, setSchoolId] = useState("");
  const [program, setProgram] = useState("");

  const selectedSchool = schools.find(s => s.id === schoolId);

  const handleConvert = async () => {
    if (!lead || !schoolId || !program) return;
    setLoading(true);
    try {
      const university = selectedSchool?.name || "TBD";
      
      const payload = {
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        country: lead.country,
        program: program,
        course: program,
        university: university,
        schoolId: schoolId,
        intake: "TBD",
        status: "Contacted",
        branch: "Head Office",
        counselorId: "",
        counselorName: "Unassigned",
        tags: ["Converted Lead", lead.source],
        applications: [],
        userId: "" // Placeholder
      };

      console.log("[ConvertLeadDialog] Submitting Payload:", payload);

      // 1. Establish Student Profile
      await addStudent(payload);

      // 2. Transition Lead Node
      await updateLead(lead.id, { stage: 'Converted' });
      
      toast({
        title: "Clinical Conversion Complete",
        description: `Candidate ${lead.name} is now a registered Student.`,
      });
      
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
            <Target className="w-5 h-5 text-green-600" />
            Conversion Protocol
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-widest">
            Transitioning Lead: {lead?.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-6">
          <div className="p-4 bg-slate-50 border rounded-xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase text-white/70">Target Pipeline</p>
              <p className="text-sm font-black text-white uppercase">Student Registry Portal</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Initial University Path</Label>
              <Select onValueChange={(val) => { setSchoolId(val); setProgram(""); }} value={schoolId}>
                <SelectTrigger className="h-11 font-black uppercase text-[10px]">
                  <SelectValue placeholder="Select Institution" />
                </SelectTrigger>
                <SelectContent>
                  {schools.map(s => <SelectItem key={s.id} value={s.id} className="text-[10px] font-black uppercase">{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Assigned Program</Label>
              <Select onValueChange={setProgram} value={program} disabled={!schoolId}>
                <SelectTrigger className="h-11 font-black uppercase text-[10px]">
                  <SelectValue placeholder="Select Course" />
                </SelectTrigger>
                <SelectContent>
                  {selectedSchool?.programmes.map(p => <SelectItem key={p.name} value={p.name} className="text-[10px] font-black uppercase">{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-[10px] font-black uppercase">Abort</Button>
          <Button onClick={handleConvert} disabled={loading || !schoolId || !program} className="bg-green-600 hover:bg-green-700 text-white font-black uppercase text-[10px] tracking-widest gap-2 h-11 px-6">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><GraduationCap className="w-4 h-4" /> Finalize Conversion</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
