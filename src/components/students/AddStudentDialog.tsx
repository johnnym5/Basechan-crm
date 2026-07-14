
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStudents } from "@/hooks/useStudents";
import { useInstitutes } from "@/hooks/useInstitutes";
import { useSettings } from "@/hooks/useSettings";
import { useState, useEffect } from "react";
import { Application, Branch, UserProfile } from "@/lib/types";
import { collection, query, getDocs, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Invalid phone number"),
  schoolId: z.string().min(1, "Please select a university"),
  program: z.string().min(1, "Please select a course"),
  intake: z.string().min(2, "Intake is required"),
  country: z.string().min(2, "Country is required"),
  branch: z.string().optional(),
  counselorId: z.string().min(1, "Assign a counselor"),
  status: z.string().min(1, "Status is required"),
  businessModel: z.enum(["B2B", "B2C"]),
  assignedAgentId: z.string().optional(),
});

interface AddStudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddStudentDialog({ open, onOpenChange }: AddStudentDialogProps) {
  const { addStudent } = useStudents();
  const { institutes: schools } = useInstitutes();
  const { pipelineStages } = useSettings();
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [agents, setAgents] = useState<UserProfile[]>([]);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      schoolId: "",
      program: "",
      intake: "",
      country: "",
      branch: "Head Office",
      counselorId: "",
      status: "Lead",
      businessModel: "B2C",
      assignedAgentId: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      const branchSnap = await getDocs(query(collection(db, "branches")));
      setBranches(branchSnap.docs.map(d => ({ id: d.id, ...d.data() } as Branch)));
      
      const staffSnap = await getDocs(query(collection(db, "users"), where("role", "in", ["admin", "counselor", "staff", "superadmin"])));
      setStaff(staffSnap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile)));

      const agentSnap = await getDocs(query(collection(db, "users"), where("role", "in", ["agent", "sub-agent"])));
      setAgents(agentSnap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile)));
    };
    if (open) fetchData();
  }, [open]);

  const selectedSchool = schools.find(s => s.id === selectedSchoolId);
  const businessModel = form.watch("businessModel");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const universityName = schools.find(s => s.id === values.schoolId)?.name || "";
    const counselorName = staff.find(s => s.uid === values.counselorId)?.name || "Unassigned";
    
    const initialApp: Application = {
      id: crypto.randomUUID(),
      schoolId: values.schoolId,
      university: universityName,
      program: values.program,
      status: 'Pending',
      updatedAt: Date.now()
    };

    const payload = {
      ...values,
      university: universityName,
      course: values.program,
      counselorName: counselorName,
      applications: [initialApp],
      tags: [values.businessModel],
      userId: "" // Placeholder
    };

    console.log("[AddStudentDialog] Submitting Payload:", payload);

    await addStudent(payload);
    form.reset();
    setSelectedSchoolId("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-black uppercase tracking-widest text-white">Register New Student</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <div className="p-4 bg-muted/30 rounded-xl space-y-4 border border-border/50">
              <FormField
                control={form.control}
                name="businessModel"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Recruitment Business Model</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="B2C" id="r1" />
                          <Label htmlFor="r1" className="text-[10px] font-black uppercase cursor-pointer">B2C (Direct)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="B2B" id="r2" />
                          <Label htmlFor="r2" className="text-[10px] font-black uppercase cursor-pointer">B2B (Partner)</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {businessModel === 'B2B' && (
                <FormField
                  control={form.control}
                  name="assignedAgentId"
                  render={({ field }) => (
                    <FormItem className="animate-in fade-in slide-in-from-top-1">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-primary">Source Partner / Agent</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-10 border-primary/20 bg-background font-bold text-xs">
                            <SelectValue placeholder="Select Agent" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {agents.map(a => (
                            <SelectItem key={a.uid} value={a.uid} className="text-[10px] font-black uppercase">{a.name} ({a.username})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} className="h-11 border-white/20 bg-white/5 text-white font-bold" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Email Address</FormLabel>
                    <FormControl>
                      <Input placeholder="john@example.com" {...field} className="h-11 border-white/20 bg-white/5 text-white font-bold" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+234..." {...field} className="h-11 border-white/20 bg-white/5 text-white font-bold" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="schoolId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">University</FormLabel>
                    <Select 
                      onValueChange={(val) => {
                        field.onChange(val);
                        setSelectedSchoolId(val);
                        form.setValue('program', ''); 
                      }} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-11 border-white/20 bg-white/5 text-white">
                          <SelectValue placeholder="Select School" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {schools.map(school => (
                          <SelectItem key={school.id} value={school.id}>{school.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="program"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Course</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedSchoolId}>
                      <FormControl>
                        <SelectTrigger className="h-11 border-white/20 bg-white/5 text-white">
                          <SelectValue placeholder="Select Course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {selectedSchool?.programmes.map(prog => (
                          <SelectItem key={prog.name} value={prog.name}>{prog.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="intake"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Intake</FormLabel>
                    <FormControl>
                      <Input placeholder="Sept 2025" {...field} className="h-11 border-white/20 bg-white/5 text-white font-bold" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Nationality</FormLabel>
                    <FormControl>
                      <Input placeholder="Nigeria" {...field} className="h-11 border-white/20 bg-white/5 text-white font-bold" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="branch"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Branch Office</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 border-white/20 bg-white/5 text-white">
                          <SelectValue placeholder="Select Branch" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Head Office">Head Office</SelectItem>
                        {branches.map(b => (
                          <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="counselorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Assigned Counselor</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 border-white/20 bg-white/5 text-white">
                          <SelectValue placeholder="Select Counselor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {staff.map(s => (
                          <SelectItem key={s.uid} value={s.uid}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Initial Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 border-white/20 bg-white/5 text-white">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pipelineStages.map(s => (
                        <SelectItem key={s} value={s} className="text-[10px] font-black uppercase">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter className="pt-6 border-t">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="text-[10px] font-black uppercase tracking-widest">
                Cancel
              </Button>
              <Button type="submit" className="text-[10px] font-black uppercase tracking-widest bg-primary shadow-lg shadow-primary/20 px-8 h-12">Create Profile</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
