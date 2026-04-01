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
import { Eye, EyeOff, ShieldCheck, Save, Loader2, AlertTriangle } from "lucide-react";
import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  name: z.string().min(2, "Full legal name is required"),
  username: z.string().min(2, "Terminal username is required"),
  passphrase: z.string().min(4, "Security passphrase must be at least 4 characters"),
});

interface EditStaffDialogProps {
  user: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefresh: () => void;
}

export function EditStaffDialog({ user, open, onOpenChange, onRefresh }: EditStaffDialogProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      username: "",
      passphrase: "",
    },
  });

  useEffect(() => {
    if (user && open) {
      form.reset({
        name: user.name || "",
        username: user.username || "",
        passphrase: user.passphrase || "",
      });
    }
  }, [user, open, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        name: values.name.trim(),
        username: values.username.trim().toLowerCase(),
        passphrase: values.passphrase.trim(),
        updatedAt: Timestamp.now()
      });
      
      toast({
        title: "Dossier Updated",
        description: `Personnel registry for ${values.name} successfully modified. Credential changes reflect immediately on next entry.`,
      });
      
      onRefresh();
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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Legal Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-12 border-slate-200" placeholder="Personnel Name" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Terminal Username</FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      className="h-12 border-slate-200" 
                      placeholder="username"
                      onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))}
                    />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="passphrase"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Manual Passphrase Override</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input 
                        {...field} 
                        type={showPassword ? "text" : "password"} 
                        className="h-12 border-slate-200 pr-12 font-mono" 
                        placeholder="••••••••"
                      />
                    </FormControl>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors p-2"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />

            <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-[9px] text-amber-700 font-bold uppercase leading-relaxed">
                Warning: Overriding the passphrase here changes the user's primary access key. Ensure the user is notified of their new credentials to prevent terminal lockout.
              </p>
            </div>

            <DialogFooter className="pt-6">
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-12 font-black uppercase tracking-widest shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Commit Changes
                    <Save className="ml-2 w-4 h-4" />
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
