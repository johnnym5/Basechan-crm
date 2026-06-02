"use client";

import { useState, useEffect } from "react";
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
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Save, 
  Loader2, 
  AlertTriangle,
  Building2
} from "lucide-react";
import { doc, updateDoc, Timestamp } from "firebase/firestore";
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
  passphrase: z.string().min(4, "Security passphrase must be at least 4 characters"),
  role: z.string().min(1, "Role is required"),
  organisationName: z.string().optional(),
});

interface EditStaffDialogProps {
  user: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditStaffDialog({ user, open, onOpenChange }: EditStaffDialogProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      username: "",
      passphrase: "",
      role: "",
      organisationName: "",
    },
  });

  useEffect(() => {
    if (user && open) {
      form.reset({
        name: user.name || user.fullName || "",
        username: user.username || "",
        passphrase: user.passphrase || "",
        role: user.role || "staff",
        organisationName: user.organisationName || "",
      });
    }
  }, [user, open, form]);

  const currentRole = form.watch("role");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const userId = user?.uid || user?.id;
    if (!userId) return;
    
    setLoading(true);
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        name: values.name.trim(),
        fullName: values.name.trim(),
        username: values.username.trim().toLowerCase(),
        passphrase: values.passphrase.trim(),
        role: values.role,
        organisationName: values.organisationName?.trim() || null,
        updatedAt: Timestamp.now()
      });
      
      toast({
        title: "Dossier Updated",
        description: `Personnel registry for ${values.name} successfully modified.`,
      });
      
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Administrative Protocol Failed",
        description: "Registry constraints blocked the manual data override.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] border-none shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
        <DialogHeader className="pt-4">
          <DialogTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3 text-slate-900">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Edit Personnel Dossier
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorization Role</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 uppercase text-[10px] font-black">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="superadmin" className="text-[10px] font-black uppercase">SuperAdmin</SelectItem>
                      <SelectItem value="admin" className="text-[10px] font-black uppercase">Admin</SelectItem>
                      <SelectItem value="counselor" className="text-[10px] font-black uppercase">Counselor</SelectItem>
                      <SelectItem value="agent" className="text-[10px] font-black uppercase">Agent (Partner)</SelectItem>
                      <SelectItem value="sub-agent" className="text-[10px] font-black uppercase">Sub-Agent</SelectItem>
                      <SelectItem value="operations" className="text-[10px] font-black uppercase">Operations</SelectItem>
                      <SelectItem value="finance" className="text-[10px] font-black uppercase">Finance</SelectItem>
                      <SelectItem value="student" className="text-[10px] font-black uppercase">Student</SelectItem>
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
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input {...field} className="h-11 pl-10 border-primary/20 bg-primary/5 font-bold" />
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
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Legal Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11 border-slate-200" placeholder="Personnel Name" />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Username</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-11 border-slate-200" onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="passphrase"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Passphrase</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input 
                          {...field} 
                          type={showPassword ? "text" : "password"} 
                          className="h-11 border-slate-200 pr-12 font-mono" 
                        />
                      </FormControl>
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors p-2">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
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
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="mr-2 w-4 h-4" /> Commit Changes</>}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
