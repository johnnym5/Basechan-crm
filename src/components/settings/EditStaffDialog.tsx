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
  Building2,
  Settings2,
  Lock,
  ChevronRight,
  Shield,
  Zap,
  Info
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
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { FEATURE_TEMPLATES } from "@/lib/rbac";

const ALL_FEATURES = [
  { id: 'overview', label: 'Dashboard', roles: ['admin', 'counselor', 'agent', 'student'] },
  { id: 'leads', label: 'Admissions Inflow', roles: ['admin', 'counselor', 'agent'] },
  { id: 'students', label: 'Student Hub', roles: ['admin', 'counselor', 'agent'] },
  { id: 'discovery', label: 'Discovery Agent', roles: ['admin', 'counselor'] },
  { id: 'attendance', label: 'Attendance Ledger', roles: ['admin', 'teacher'] },
  { id: 'institutions', label: 'Universities', roles: ['admin', 'counselor'] },
  { id: 'pipeline', label: 'Pipelines', roles: ['admin'] },
  { id: 'tasks', label: 'Task Center', roles: ['admin', 'counselor', 'finance'] },
  { id: 'finance', label: 'Financial Hub', roles: ['admin', 'finance'] },
  { id: 'settings', label: 'Admin Center', roles: ['admin'] },
  { id: 'programs', label: 'Course Search', roles: ['admin', 'counselor', 'student', 'agent'] },
  { id: 'applications', label: 'My Applications', roles: ['student'] },
  { id: 'documents', label: 'Document Vault', roles: ['student'] },
  { id: 'services', label: 'Support Services', roles: ['student'] },
  { id: 'visa', label: 'Visa Tracker', roles: ['admin', 'counselor'] },
  { id: 'messages', label: 'Communication Hub', roles: ['admin', 'counselor', 'agent', 'student'] },
  { id: 'commissions', label: 'Partner Yield', roles: ['agent', 'sub-agent'] },
];

const formSchema = z.object({
  name: z.string().min(2, "Full legal name is required"),
  username: z.string().min(2, "Portal username is required"),
  passphrase: z.string().min(4, "Security passphrase must be at least 4 characters"),
  role: z.string().min(1, "Role is required"),  status: z.enum(['Active', 'Disabled']).default('Active'),  organisationName: z.string().optional(),
  features: z.record(z.string(), z.enum(["enabled", "disabled", "hidden"])).optional(),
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
      status: 'Active',
      organisationName: "",
      features: {},
    },
  });

  useEffect(() => {
    if (user && open) {
      const roleTemplate = FEATURE_TEMPLATES[user.role] || FEATURE_TEMPLATES.student;
      form.reset({
        name: user.name || user.fullName || "",
        username: user.username || "",
        passphrase: user.passphrase || "",
        role: user.role || "staff",
        status: user.status || 'Active',
        organisationName: user.organisationName || "",
        features: {
          ...roleTemplate,
          ...user.features,
        },
      });
    }
  }, [user, open, form]);

  const currentRole = form.watch("role");
  const currentFeatures = form.watch("features") || {};

  const handleApplyTemplate = () => {
    const template = FEATURE_TEMPLATES[currentRole] || FEATURE_TEMPLATES.student;
    form.setValue('features', template);
    toast({ title: "Template Applied", description: `Applied standard ${currentRole} feature set.` });
  };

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
        status: values.status,
        organisationName: values.organisationName?.trim() || null,
        features: values.features,
        updatedAt: Timestamp.now()
      });
      
      toast({
        title: "Profile Updated",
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
      <DialogContent className="sm:max-w-[550px] max-h-[85vh] p-0 border-none shadow-2xl overflow-hidden flex flex-col">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
        <DialogHeader className="p-6 pt-8 bg-muted/20 border-b shrink-0">
          <DialogTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3 text-white">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Edit Personnel Profile
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1 min-h-0 scrollbar-visible">
              <div className="p-6 space-y-8">
                {/* ACCOUNT IDENTITY */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                    <Lock className="w-3 h-3" />
                    Identity Record
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[9px] font-black uppercase tracking-widest text-white/70">Authorization Role</FormLabel>
                          <Select onValueChange={(val) => { field.onChange(val); handleApplyTemplate(); }} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-10 uppercase text-[10px] font-black border-white/20 bg-white/5 text-white">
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
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[9px] font-black uppercase tracking-widest text-white/70">Legal Name</FormLabel>
                          <FormControl><Input {...field} className="h-10 border-white/20 bg-white/5 text-white text-xs font-bold" /></FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  {['agent', 'sub-agent'].includes(currentRole) && (
                    <FormField
                      control={form.control}
                      name="organisationName"
                      render={({ field }) => (
                        <FormItem className="animate-in fade-in slide-in-from-top-1">
                          <FormLabel className="text-[9px] font-black uppercase tracking-widest text-primary">Partner Organization</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/70" />
                              <Input {...field} className="h-10 pl-9 border-primary/20 bg-primary/5 text-xs font-bold" />
                            </div>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[9px] font-black uppercase tracking-widest text-white/70">Username</FormLabel>
                          <FormControl><Input {...field} className="h-10 border-white/20 bg-white/5 text-white text-xs font-mono" /></FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[9px] font-black uppercase tracking-widest text-white/70">Account Status</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="h-10 border-white/20 bg-white/5 text-white text-xs font-black uppercase">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Active" className="text-[10px] font-black uppercase">Active</SelectItem>
                              <SelectItem value="Disabled" className="text-[10px] font-black uppercase">Disabled</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="passphrase"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[9px] font-black uppercase tracking-widest text-white/70">Passphrase</FormLabel>
                          <div className="relative">
                            <FormControl><Input {...field} type={showPassword ? "text" : "password"} className="h-10 border-white/20 bg-white/5 text-white pr-10 font-mono text-xs" /></FormControl>
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70">
                              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* FEATURE PERMISSIONS */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                      <Zap className="w-3 h-3" />
                      Function Permissions
                    </h4>
                    <Button type="button" variant="ghost" size="sm" onClick={handleApplyTemplate} className="h-6 text-[8px] font-black uppercase bg-primary/5 text-primary hover:bg-primary/10">
                      Reset to {currentRole} Template
                    </Button>
                  </div>

                  <div className="p-4 rounded-2xl border bg-slate-50/50 space-y-4">
                    <div className="grid grid-cols-1 gap-2">
                      {ALL_FEATURES.map((feature) => (
                        <div key={feature.id} className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-100 group hover:border-primary/20 transition-all">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-1.5 h-6 rounded-full transition-colors",
                              (currentFeatures[feature.id] || 'hidden') === 'enabled' ? "bg-green-500" :
                              (currentFeatures[feature.id] || 'hidden') === 'disabled' ? "bg-amber-500" : "bg-slate-200"
                            )} />
                            <span className="text-[10px] font-black uppercase text-slate-700">{feature.label}</span>
                          </div>
                          <Select 
                            value={currentFeatures[feature.id] || 'hidden'} 
                            onValueChange={(val: any) => {
                              const updated = { ...currentFeatures, [feature.id]: val };
                              form.setValue('features', updated);
                            }}
                          >
                            <SelectTrigger className="h-7 w-28 text-[8px] font-black uppercase border-none bg-slate-50 focus:ring-0">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="enabled" className="text-[8px] font-black uppercase text-green-600">Enabled</SelectItem>
                              <SelectItem value="disabled" className="text-[8px] font-black uppercase text-amber-600">Disabled</SelectItem>
                              <SelectItem value="hidden" className="text-[8px] font-black uppercase text-white/70">Hidden</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex gap-3">
                    <Info className="w-4 h-4 text-blue-600 shrink-0" />
                    <p className="text-[9px] text-blue-700 font-bold uppercase leading-relaxed">
                      "Disabled" features remain visible in the sidebar but are greyed out. "Hidden" features are completely removed from the user's portal interface.
                    </p>
                  </div>
                </div>
              </div>
            </ScrollArea>

            <DialogFooter className="p-6 bg-muted/20 border-t">
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-12 font-black uppercase tracking-widest shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="mr-2 w-4 h-4" /> Update</>}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
