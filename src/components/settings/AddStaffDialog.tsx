
"use client";

import { useState } from "react";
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
import { UserPlus, Loader2, ShieldCheck } from "lucide-react";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  name: z.string().min(2, "Full legal name is required"),
  username: z.string().min(2, "Terminal username is required"),
  email: z.string().email("Authorized email is required"),
  role: z.enum(["admin", "counselor", "finance", "staff", "student", "agent", "sub-agent"]),
  password: z.string().min(6, "Initial password must be at least 6 characters"),
});

interface AddStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefresh: () => void;
}

export function AddStaffDialog({ open, onOpenChange, onRefresh }: AddStaffDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      role: "staff",
      password: "BSIhub" + Math.floor(1000 + Math.random() * 9000),
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      const uid = crypto.randomUUID(); // Placeholder ID until actual Auth signup
      const userRef = doc(db, "users", uid);
      
      await setDoc(userRef, {
        uid,
        id: uid,
        name: values.name.trim(),
        username: values.username.trim().toLowerCase(),
        email: values.email.trim().toLowerCase(),
        role: values.role,
        passphrase: values.password,
        isActive: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        permissions: {
          showCRM: !['student'].includes(values.role),
          showPOF: ['admin', 'finance', 'superadmin'].includes(values.role),
          showAnalytics: ['admin', 'superadmin'].includes(values.role),
          canAdd: !['student'].includes(values.role),
          canEdit: !['student', 'agent', 'sub-agent'].includes(values.role),
          canDelete: values.role === 'admin',
          canViewAllData: ['admin', 'superadmin', 'counselor'].includes(values.role)
        }
      });
      
      toast({
        title: "Personnel Registered",
        description: `${values.name} has been added to the agency registry.`,
      });
      
      form.reset();
      onRefresh();
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: "Registry constraints blocked the creation of this record.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-none shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
        <DialogHeader className="pt-4">
          <DialogTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3 text-slate-900">
            <UserPlus className="w-5 h-5 text-primary" />
            Register Agency Personnel
          </DialogTitle>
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
                    <Input {...field} className="h-11 border-slate-200" placeholder="John Doe" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Username</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-11 border-slate-200" placeholder="jdoe" onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized Email</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" className="h-11 border-slate-200" placeholder="user@bsihub.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Operational Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 border-slate-200 uppercase text-[10px] font-black">
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="admin" className="text-[10px] font-black uppercase">Admin</SelectItem>
                        <SelectItem value="counselor" className="text-[10px] font-black uppercase">Counselor</SelectItem>
                        <SelectItem value="finance" className="text-[10px) font-black uppercase">Finance</SelectItem>
                        <SelectItem value="agent" className="text-[10px] font-black uppercase">Agent</SelectItem>
                        <SelectItem value="sub-agent" className="text-[10px] font-black uppercase">Sub-Agent</SelectItem>
                        <SelectItem value="staff" className="text-[10px] font-black uppercase">Staff</SelectItem>
                        <SelectItem value="student" className="text-[10px] font-black uppercase">Student</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Initial Password</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-11 border-slate-200 font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="pt-6">
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-12 font-black uppercase tracking-widest shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Establish Record"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
