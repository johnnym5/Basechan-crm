"use client";

import React, { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegister } from "react-hook-form";
import { CalendarDays, ContactRound, GraduationCap, Loader2, Save, ShieldCheck, UserRound } from "lucide-react";
import type { Student } from "@/lib/types";
import { useStudents } from "@/hooks/useStudents";
import { useToast } from "@/hooks/use-toast";
import { studentProfileSchema, toStudentProfileFormValues, toStudentProfileUpdates, type StudentProfileFormValues } from "@/lib/student-portal/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ProfileField({ label, name, register, error, type = "text", disabled = false }: {
  label: string;
  name: keyof StudentProfileFormValues;
  register: UseFormRegister<StudentProfileFormValues>;
  error?: string;
  type?: string;
  disabled?: boolean;
}) {
  return <div className="space-y-1.5">
    <label htmlFor={`student-profile-${name}`} className="text-xs font-medium text-slate-600">{label}</label>
    <Input id={`student-profile-${name}`} type={type} {...register(name)} disabled={disabled} className="h-10 rounded-lg border-slate-200 bg-white text-sm" aria-invalid={Boolean(error)} />
    {error && <p className="text-xs text-rose-700">{error}</p>}
  </div>;
}

export function StudentProfileWorkspace({ student, readOnly = false }: { student: Student; readOnly?: boolean }) {
  const { updateStudent } = useStudents();
  const { toast } = useToast();
  const form = useForm<StudentProfileFormValues>({
    resolver: zodResolver(studentProfileSchema),
    defaultValues: toStudentProfileFormValues(student),
  });
  const { register, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = form;

  useEffect(() => { reset(toStudentProfileFormValues(student)); }, [student, reset]);

  const submit = async (values: StudentProfileFormValues) => {
    try {
      await updateStudent(student.id, toStudentProfileUpdates(values));
      reset(values);
      toast({ title: "Profile saved", description: "Your changes were saved on this device and queued to sync." });
    } catch (error) {
      console.error("Failed to save student profile:", error);
      toast({ variant: "destructive", title: "Profile not saved", description: "Could not save your changes on this device. Your entries are still here; please try again." });
    }
  };

  return <div className="mx-auto w-full max-w-[1000px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">{readOnly ? `${student.name || "Student"}'s profile` : "My profile"}</h1><p className="mt-1 text-sm text-slate-600">{readOnly ? "View profile details linked to your account." : "Review your contact, personal, and study preference details."}</p></div>
      <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800"><ShieldCheck className="size-4" />{readOnly ? "Read only" : "Your student record"}</span>
    </header>

    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5"><span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><UserRound className="size-4" /></span><div><h2 className="text-sm font-semibold text-slate-950">Account details</h2><p className="text-xs text-slate-500">Identity fields are managed by your adviser.</p></div></div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5"><div><p className="text-xs text-slate-500">Full name</p><p className="mt-1 text-sm font-medium text-slate-900">{student.name || "Not provided"}</p></div><div><p className="text-xs text-slate-500">Sign-in email</p><p className="mt-1 break-all text-sm font-medium text-slate-900">{student.email || "Not provided"}</p></div></div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5"><span className="flex size-9 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700"><ContactRound className="size-4" /></span><div><h2 className="text-sm font-semibold text-slate-950">Contact details</h2><p className="text-xs text-slate-500">Use numbers and addresses where your adviser can reach you.</p></div></div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5"><ProfileField label="Mobile number" name="phone" register={register} error={errors.phone?.message} type="tel" disabled={readOnly} /><ProfileField label="Alternate mobile" name="alternateMobile" register={register} error={errors.alternateMobile?.message} type="tel" disabled={readOnly} /><ProfileField label="Alternate email" name="alternateEmail" register={register} error={errors.alternateEmail?.message} type="email" disabled={readOnly} /><ProfileField label="Address" name="address" register={register} error={errors.address?.message} disabled={readOnly} /></div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5"><span className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-700"><CalendarDays className="size-4" /></span><div><h2 className="text-sm font-semibold text-slate-950">Personal details</h2><p className="text-xs text-slate-500">Keep these details accurate for your student record.</p></div></div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5"><ProfileField label="Date of birth" name="dob" register={register} error={errors.dob?.message} type="date" disabled={readOnly} /><ProfileField label="Gender" name="gender" register={register} error={errors.gender?.message} disabled={readOnly} /></div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5"><span className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><GraduationCap className="size-4" /></span><div><h2 className="text-sm font-semibold text-slate-950">Study preferences</h2><p className="text-xs text-slate-500">Your adviser uses these preferences to support your applications.</p></div></div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5"><ProfileField label="City" name="city" register={register} error={errors.city?.message} disabled={readOnly} /><ProfileField label="State / region" name="state" register={register} error={errors.state?.message} disabled={readOnly} /><ProfileField label="Country of residence" name="country" register={register} error={errors.country?.message} disabled={readOnly} /><ProfileField label="Highest education" name="highestEducation" register={register} error={errors.highestEducation?.message} disabled={readOnly} /><ProfileField label="Area of interest" name="areaOfInterest" register={register} error={errors.areaOfInterest?.message} disabled={readOnly} /><ProfileField label="Preferred destination" name="destinationCountry" register={register} error={errors.destinationCountry?.message} disabled={readOnly} /></div>
      </section>

      {!readOnly && <div className="sticky bottom-2 flex justify-end gap-2 rounded-xl border border-slate-200 bg-white/95 p-3 backdrop-blur">
        <Button type="button" variant="outline" disabled={!isDirty || isSubmitting} onClick={() => reset(toStudentProfileFormValues(student))} className="h-9 rounded-lg border-slate-200 text-xs">Discard</Button>
        <Button type="submit" disabled={!isDirty || isSubmitting} className="h-9 rounded-lg bg-blue-700 px-4 text-xs text-white hover:bg-blue-800">{isSubmitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}{isSubmitting ? "Saving" : "Save changes"}</Button>
      </div>}
    </form>
  </div>;
}
