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
import { useState, useEffect } from "react";
import { Application, Branch, UserProfile } from "@/lib/types";
import { collection, query, getDocs, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Invalid phone number"),
  schoolId: z.string().min(1, "Please select a university"),
  program: z.string().min(1, "Please select a programme"),
  intake: z.string().min(2, "Intake (e.g. Sept 2024) is required"),
  country: z.string().min(2, "Country is required"),
  branch: z.string().optional(),
  counselorId: z.string().min(1, "Assign a counselor"),
  status: z.enum(["Lead", "Contacted", "Applied", "Reviewing", "Accepted", "Enrolled"]),
});

interface AddStudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddStudentDialog({ open, onOpenChange }: AddStudentDialogProps) {
  const { addStudent } = useStudents();
  const { institutes: schools } = useInstitutes();
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staff, setStaff] = useState<UserProfile[]>([]);
  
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
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      const branchSnap = await getDocs(query(collection(db, "branches")));
      setBranches(branchSnap.docs.map(d => ({ id: d.id, ...d.data() } as Branch)));
      
      const staffSnap = await getDocs(query(collection(db, "users"), where("role", "in", ["admin", "counselor", "staff", "superadmin"])));
      setStaff(staffSnap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile)));
    };
    if (open) fetchData();
  }, [open]);

  const selectedSchool = schools.find(s => s.id === selectedSchoolId);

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

    await addStudent({
      name: values.name,
      email: values.email,
      phone: values.phone,
      schoolId: values.schoolId,
      university: universityName,
      program: values.program,
      course: values.program, 
      intake: values.intake,
      country: values.country,
      branch: values.branch,
      counselorId: values.counselorId,
      counselorName: counselorName,
      status: values.status,
      applications: [initialApp],
      tags: []
    });
    form.reset();
    setSelectedSchoolId("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-black uppercase tracking-widest text-slate-900">Initialize Student Dossier</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Legal Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} className="h-11 border-slate-200" />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized Email</FormLabel>
                    <FormControl>
                      <Input placeholder="john@example.com" {...field} className="h-11 border-slate-200" />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Phone Contact</FormLabel>
                    <FormControl>
                      <Input placeholder="+234..." {...field} className="h-11 border-slate-200" />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target University</FormLabel>
                    <Select 
                      onValueChange={(val) => {
                        field.onChange(val);
                        setSelectedSchoolId(val);
                        form.setValue('program', ''); 
                      }} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-11 border-slate-200">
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Academic Programme</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedSchoolId}>
                      <FormControl>
                        <SelectTrigger className="h-11 border-slate-200">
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Desired Intake</FormLabel>
                    <FormControl>
                      <Input placeholder="Sept 2025" {...field} className="h-11 border-slate-200" />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Country of Origin</FormLabel>
                    <FormControl>
                      <Input placeholder="Nigeria" {...field} className="h-11 border-slate-200" />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Regional Hub</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 border-slate-200">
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Assigned Counselor</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 border-slate-200">
                          <SelectValue placeholder="Select Personnel" />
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
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pipeline Stage</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 border-slate-200">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Lead">Lead</SelectItem>
                      <SelectItem value="Contacted">Contacted</SelectItem>
                      <SelectItem value="Applied">Applied</SelectItem>
                      <SelectItem value="Reviewing">Reviewing</SelectItem>
                      <SelectItem value="Accepted">Accepted</SelectItem>
                      <SelectItem value="Enrolled">Enrolled</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter className="pt-6 border-t">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="text-[10px] font-black uppercase tracking-widest">
                Abort
              </Button>
              <Button type="submit" className="text-[10px] font-black uppercase tracking-widest bg-primary shadow-lg shadow-primary/20 px-8 h-12">Authorize Dossier</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
