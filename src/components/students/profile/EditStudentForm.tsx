"use client";

import { useEffect, useState, useCallback } from "react";
import { Student } from "@/lib/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  MaterialPopUpCard,
  MaterialPopUpCardContent,
  MaterialPopUpCardHeader,
  MaterialPopUpCardTitle,
  MaterialPopUpCardDescription,
  MaterialPopUpCardBody,
  MaterialPopUpCardFooter,
  AnimatedStep,
} from "@/components/ui/material-pop-up-card";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, ChevronRight, Check, Loader2, User, Mail, GraduationCap, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ──────────── Schema ────────────
const studentFormSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  dob: z.string().optional(),
  gender: z.string().optional(),
  email: z.string().email("Invalid email"),
  alternateEmail: z.string().email("Invalid email").optional().or(z.literal('')),
  phone: z.string().min(5, "Phone is required"),
  alternateMobile: z.string().optional(),
  country: z.string().min(2, "Country is required"),
  state: z.string().optional(),
  city: z.string().optional(),
  highestEducation: z.string().optional(),
  areaOfInterest: z.string().optional(),
  intake: z.string().optional(),
  preferredIntakeYear: z.string().optional(),
  destinationCountry: z.string().optional(),
  testScore: z.string().optional(),
  utmSource: z.string().optional(),
  branch: z.string().optional(),
  notes: z.string().optional(),
});

type StudentFormValues = z.infer<typeof studentFormSchema>;

// ──────────── Step Definitions ────────────
const STEPS = [
  {
    id: "personal",
    label: "Personal",
    icon: User,
    fields: ["firstName", "lastName", "dob", "gender"] as const,
  },
  {
    id: "contact",
    label: "Contact",
    icon: Mail,
    fields: ["email", "alternateEmail", "phone", "alternateMobile", "country", "state", "city"] as const,
  },
  {
    id: "academic",
    label: "Academic",
    icon: GraduationCap,
    fields: ["highestEducation", "areaOfInterest", "intake", "preferredIntakeYear", "destinationCountry", "testScore"] as const,
  },
  {
    id: "admin",
    label: "Admin",
    icon: Settings2,
    fields: ["utmSource", "branch", "notes"] as const,
  },
] as const;

// ──────────── Props ────────────
interface EditStudentFormProps {
  student: Student;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Student>) => Promise<void> | void;
}

// ──────────── Component ────────────
export function EditStudentForm({ student, isOpen, onClose, onSave }: EditStudentFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      firstName: student.name.split(' ')[0] || '',
      lastName: student.name.split(' ').slice(1).join(' ') || '',
      dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '',
      gender: student.gender || '',
      email: student.email || '',
      alternateEmail: student.alternateEmail || '',
      phone: student.phone || '',
      alternateMobile: student.alternateMobile || '',
      country: student.country || '',
      state: student.state || '',
      city: student.city || '',
      highestEducation: student.highestEducation || '',
      areaOfInterest: student.areaOfInterest || student.course || '',
      intake: student.intake || '',
      preferredIntakeYear: student.preferredIntakeYear || '',
      destinationCountry: student.destinationCountry || '',
      testScore: student.testScore || '',
      utmSource: student.utmSource || '',
      branch: student.branch || '',
      notes: student.notes || '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        firstName: student.name.split(' ')[0] || '',
        lastName: student.name.split(' ').slice(1).join(' ') || '',
        dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '',
        gender: student.gender || '',
        email: student.email || '',
        alternateEmail: student.alternateEmail || '',
        phone: student.phone || '',
        alternateMobile: student.alternateMobile || '',
        country: student.country || '',
        state: student.state || '',
        city: student.city || '',
        highestEducation: student.highestEducation || '',
        areaOfInterest: student.areaOfInterest || student.course || '',
        intake: student.intake || '',
        preferredIntakeYear: student.preferredIntakeYear || '',
        destinationCountry: student.destinationCountry || '',
        testScore: student.testScore || '',
        utmSource: student.utmSource || '',
        branch: student.branch || '',
        notes: student.notes || '',
      });
      setCurrentStep(0);
      setDirection(1);
    }
  }, [form, student, isOpen]);

  const goNext = useCallback(() => {
    if (currentStep < STEPS.length - 1) {
      setDirection(1);
      setCurrentStep((s) => s + 1);
    }
  }, [currentStep]);

  const goPrev = useCallback(() => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep((s) => s - 1);
    }
  }, [currentStep]);

  const onSubmit = async (data: StudentFormValues) => {
    setIsSubmitting(true);
    const updatedData: Partial<Student> = {
      name: `${data.firstName} ${data.lastName}`.trim(),
      dob: data.dob ? new Date(data.dob).getTime() : undefined,
      gender: data.gender,
      email: data.email,
      alternateEmail: data.alternateEmail,
      phone: data.phone,
      alternateMobile: data.alternateMobile,
      country: data.country,
      state: data.state,
      city: data.city,
      highestEducation: data.highestEducation,
      areaOfInterest: data.areaOfInterest,
      intake: data.intake,
      preferredIntakeYear: data.preferredIntakeYear,
      destinationCountry: data.destinationCountry,
      testScore: data.testScore,
      utmSource: data.utmSource,
      branch: data.branch,
      notes: data.notes,
    };

    try {
      await onSave(updatedData);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLast = currentStep === STEPS.length - 1;
  const isFirst = currentStep === 0;
  const step = STEPS[currentStep];

  return (
    <MaterialPopUpCard open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <MaterialPopUpCardContent size="md" className="flex flex-col max-h-[85vh]">
        {/* ─── Header ─── */}
        <MaterialPopUpCardHeader>
          <MaterialPopUpCardTitle>Edit Student</MaterialPopUpCardTitle>
          <MaterialPopUpCardDescription>
            {student.name} — Step {currentStep + 1} of {STEPS.length}
          </MaterialPopUpCardDescription>

          {/* ─── Step Indicators ─── */}
          <div className="flex items-center gap-1 pt-3">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const isActive = i === currentStep;
              const isCompleted = i < currentStep;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setDirection(i > currentStep ? 1 : -1);
                    setCurrentStep(i);
                  }}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : isCompleted
                        ? "bg-primary/10 text-primary"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              );
            })}
          </div>
        </MaterialPopUpCardHeader>

        {/* ─── Form Body (Animated Steps) ─── */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
            <MaterialPopUpCardBody className="flex-1 min-h-[280px]">
              <AnimatedStep direction={direction} stepKey={step.id}>
                {/* Step 0: Personal Info */}
                {currentStep === 0 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="firstName" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">First Name</FormLabel>
                          <FormControl><Input placeholder="John" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="lastName" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Last Name</FormLabel>
                          <FormControl><Input placeholder="Doe" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="dob" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Birthday</FormLabel>
                          <FormControl><Input type="date" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="gender" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Gender</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"><SelectValue placeholder="Select" /></SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-2xl">
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                  </div>
                )}

                {/* Step 1: Contact Info */}
                {currentStep === 1 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Email</FormLabel>
                          <FormControl><Input type="email" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="alternateEmail" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Alt. Email</FormLabel>
                          <FormControl><Input type="email" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Mobile</FormLabel>
                          <FormControl><Input type="tel" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="alternateMobile" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Alt. Mobile</FormLabel>
                          <FormControl><Input type="tel" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <FormField control={form.control} name="country" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Country</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="state" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">State</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="city" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">City</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                  </div>
                )}

                {/* Step 2: Academic Intent */}
                {currentStep === 2 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="highestEducation" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Highest Education</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="areaOfInterest" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Area of Interest</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="intake" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Preferred Intake</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="preferredIntakeYear" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Year</FormLabel>
                          <FormControl><Input type="number" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="destinationCountry" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Destination</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="testScore" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Test Score</FormLabel>
                          <FormControl><Input placeholder="e.g. IELTS 7.5" {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                  </div>
                )}

                {/* Step 3: Admin & Tracking */}
                {currentStep === 3 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="utmSource" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">UTM Source</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" /></FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="branch" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Branch</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl h-11 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"><SelectValue placeholder="Select Branch" /></SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-2xl">
                              <SelectItem value="HQ">Headquarters</SelectItem>
                              <SelectItem value="Branch A">Branch A</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="notes" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-500 dark:text-slate-400">Notes</FormLabel>
                        <FormControl><Textarea {...field} className="rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 resize-none" rows={4} /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                )}
              </AnimatedStep>
            </MaterialPopUpCardBody>

            {/* ─── Footer Navigation ─── */}
            <MaterialPopUpCardFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={goPrev}
                disabled={isFirst}
                className="rounded-full gap-1.5 text-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>

              <div className="flex-1" />

              {isLast ? (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full gap-2 px-6 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {isSubmitting ? "Saving…" : "Save Changes"}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={goNext}
                  className="rounded-full gap-1.5 px-6 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </MaterialPopUpCardFooter>
          </form>
        </Form>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}
