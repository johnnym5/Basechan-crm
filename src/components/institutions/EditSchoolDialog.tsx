"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect, useState } from "react";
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
import { Building2, Plus, Trash2, Loader2, Save } from "lucide-react";
import { useInstitutes } from "@/hooks/useInstitutes";

const programmeSchema = z.object({
  name: z.string().min(2, "Name is required"),
  requirement: z.string().min(2, "Requirement is required"),
  tuition: z.string().min(2, "Tuition fee is required"),
  status: z.string().default("Active"),
});

const formSchema = z.object({
  name: z.string().min(3, "Institution name is required"),
  country: z.string().min(2, "Country is required"),
  intakeStatus: z.enum(["accepting", "not_accepting", "unknown", "needs_review"]),
  programmes: z.array(programmeSchema),
});

export function EditSchoolDialog({ school, open, onOpenChange }: { school: any; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { updateInstitute } = useInstitutes();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      country: "",
      intakeStatus: "unknown",
      programmes: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "programmes",
  });

  useEffect(() => {
    if (school && open) {
      form.reset({
        name: school.name,
        country: school.country,
        intakeStatus: ["accepting", "not_accepting", "unknown", "needs_review"].includes(school.intakeStatus)
          ? school.intakeStatus
          : "unknown",
        programmes: school.programmes || [],
      });
    }
  }, [school, open, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!school) return;
    setLoading(true);
    try {
      await updateInstitute(school.id, values);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
            <Building2 className="w-5 h-5 text-primary" />
            Update Institutional Profile
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest">Institution Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest">Region / Country</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="intakeStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest">Intake Status</FormLabel>
                  <FormControl>
                    <select {...field} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                      <option value="accepting">Accepting applications</option>
                      <option value="not_accepting">Not accepting</option>
                      <option value="unknown">Unknown</option>
                      <option value="needs_review">Needs review</option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">Programme Vault</h4>
                <Button type="button" variant="ghost" size="sm" className="h-7 text-[9px] font-black uppercase" onClick={() => append({ name: "", requirement: "Standard", tuition: "TBD", status: "Active" })}>
                  <Plus className="w-3 h-3 mr-1" /> Add Programme
                </Button>
              </div>
              
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-3 p-3 bg-slate-50 rounded-xl border relative group">
                  <div className="col-span-5">
                    <FormField
                      control={form.control}
                      name={`programmes.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[8px] font-black uppercase opacity-50">Programme</FormLabel>
                          <FormControl><Input className="h-8 text-[10px]" {...field} /></FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-4">
                    <FormField
                      control={form.control}
                      name={`programmes.${index}.tuition`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[8px] font-black uppercase opacity-50">Tuition</FormLabel>
                          <FormControl><Input className="h-8 text-[10px]" {...field} /></FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-2">
                    <FormField
                      control={form.control}
                      name={`programmes.${index}.requirement`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[8px] font-black uppercase opacity-50">Req.</FormLabel>
                          <FormControl><Input className="h-8 text-[10px]" {...field} /></FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-1 flex items-end justify-center pb-1">
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => remove(index)} disabled={fields.length === 1}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <DialogFooter className="pt-4 border-t">
              <Button type="submit" className="w-full h-12 font-black uppercase tracking-widest shadow-lg gap-2" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Commit Changes</>}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
