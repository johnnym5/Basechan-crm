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
import { UserPlus, Loader2, ShieldCheck, Building2 } from "lucide-react";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AGENCY_ID } from "@/lib/agency";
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
  username: z.string().min(2, "Portal username is required"),
  email: z.string().email("Authorized email is required"),
  role: z.enum(["admin", "counselor", "finance", "staff", "student", "agent", "sub-agent", "operations"]),
  organisationName: z.string().optional(),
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
      role: "counselor",
      organisationName: "",
      password: "Basechan" + Math.floor(1000 + Math.random() * 9000),
    },
  });

  const currentRole = form.watch("role");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      const uid = crypto.randomUUID(); 
      const userRef = doc(db, "users", uid);
      
      await setDoc(userRef, {
        uid,
        id: uid,
        name: values.name.trim(),
        fullName: values.name.trim(),
        username: values.username.trim().toLowerCase(),
        email: values.email.trim().toLowerCase(),
        role: values.role,
        organisationName: values.organisationName?.trim() || null,
        passphrase: values.password,
        isActive: true,
        agencyId: AGENCY_ID,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      
      toast({
        title: "Account Established",
        description: `${values.name} has been added to the agency network.`,
      });
      
      form.reset();
      onRefresh();
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration Fault",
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
          <DialogTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3 text-white">
            <UserPlus className="w-5 h-5 text-primary" />
            Initialize Account
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Operational Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 border-white/20 bg-white/5 text-white uppercase text-[10px] font-black">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="admin" className="text-[10px] font-black uppercase">Admin</SelectItem>
                      <SelectItem value="counselor" className="text-[10px] font-black uppercase">Counselor</SelectItem>
                      <SelectItem value="finance" className="text-[10px] font-black uppercase">Finance</SelectItem>
                      <SelectItem value="operations" className="text-[10px] font-black uppercase">Operations</SelectItem>
                      <SelectItem value="agent" className="text-[10px] font-black uppercase">Agent (Partner)</SelectItem>
                      <SelectItem value="sub-agent" className="text-[10px] font-black uppercase">Sub-Agent</SelectItem>
                      <SelectItem value="student" className="text-[10px] font-black uppercase">Student Account</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {['agent', 'sub-agent'].includes(currentRole) && (
              <FormField
                control={form.control}
                name="organisationName"
                render={({ field }) => (
                  <FormItem className="animate-in fade-in slide-in-from-top-1">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-primary">Organisation / Partner Name</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
                        <Input {...field} className="h-11 pl-10 border-primary/20 bg-primary/5 font-bold" placeholder="e.g., Global Admissions Ltd" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Full Legal Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11 border-white/20 bg-white/5 text-white" placeholder="John Doe" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Username</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-11 border-white/20 bg-white/5 text-white" placeholder="jdoe" onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))} />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Email Address</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" className="h-11 border-white/20 bg-white/5 text-white" placeholder="user@basechancrm.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/70">Registry Passphrase</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11 border-white/20 bg-white/5 text-white font-mono" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-6">
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-12 font-black uppercase tracking-widest shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Authorize Registration"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
