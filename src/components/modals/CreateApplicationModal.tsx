"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, ArrowRight, ArrowLeft, Loader2, Check } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useUIStore } from "@/store/useUIStore";
import { useToast } from "@/hooks/use-toast";
import { applicationService } from "@/app/dashboard/admissions-management/applicationService";
import { cn } from "@/lib/utils";

// ─── Form Schema ─────────────────────────────────────────────────────────────
const createApplicationSchema = z.object({
  studentName: z.string().min(1, "Student name is required"),
  destinationCountry: z.string().min(1, "Destination country is required"),
  university: z.string().min(1, "Institution/University is required"),
  campus: z.string().optional(),
  studyLevel: z.string().min(1, "Study level is required"),
  program: z.string().min(1, "Program name is required"),
  intakeMonth: z.string().min(1, "Intake month is required"),
  intakeYear: z.string().min(1, "Intake year is required"),
  applicationOwner: z.string().optional(),
  stage: z.string().default("Preparing Documents"),
});

type CreateApplicationValues = z.infer<typeof createApplicationSchema>;

interface CreateApplicationModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const STEP_TITLES = [
  "Student Details",
  "Academic Program",
  "Intake & Status",
];

export function CreateApplicationModal({
  isOpen,
  onClose,
}: CreateApplicationModalProps) {
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const storeModalType = useUIStore((state) => state.modalType);
  const storeModalData = useUIStore((state) => state.modalData);
  const storeCloseModal = useUIStore((state) => state.closeModal);

  const isModalOpen =
    isOpen !== undefined
      ? isOpen
      : storeModalType === "add-application" ||
        storeModalType === "create-application";

  const handleClose = () => {
    setStep(1);
    form.reset();
    if (onClose) onClose();
    else storeCloseModal();
  };

  const form = useForm<CreateApplicationValues>({
    resolver: zodResolver(createApplicationSchema),
    defaultValues: {
      studentName: "",
      destinationCountry: "United Kingdom",
      university: "",
      campus: "Main Campus",
      studyLevel: "Postgraduate",
      program: "",
      intakeMonth: "September",
      intakeYear: "2026",
      applicationOwner: "Admissions Team",
      stage: "Preparing Documents",
    },
  });

  const onSubmit = async (values: CreateApplicationValues) => {
    setIsSubmitting(true);
    try {
      await applicationService.createApplication({
        studentName: values.studentName,
        destinationCountry: values.destinationCountry,
        university: values.university,
        campus: values.campus,
        studyLevel: values.studyLevel,
        program: values.program,
        intakeMonth: values.intakeMonth,
        intakeYear: values.intakeYear,
        status: "Submitted",
        stage: values.stage,
      });

      toast({
        title: "Application Created",
        description: `Successfully initiated application for ${values.studentName}.`,
      });

      if (storeModalData?.onCreate) {
        storeModalData.onCreate();
      }

      handleClose();
    } catch (err) {
      console.error("[CreateApplicationModal] Failed to submit:", err);
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: "Could not create application record.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextStep = async () => {
    if (step === 1) {
      const valid = await form.trigger(["studentName", "destinationCountry"]);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await form.trigger(["university", "studyLevel", "program"]);
      if (valid) setStep(3);
    }
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="flex flex-col max-h-[85vh] w-full max-w-2xl rounded-[28px] bg-background text-foreground p-0 overflow-hidden border-none shadow-xl">
        {/* ── 1. Static Header ── */}
        <div className="shrink-0 p-6 pb-4 border-b border-muted flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
                New Application
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5 font-medium">
                Step {step} of 3: {STEP_TITLES[step - 1]}
              </DialogDescription>
            </div>
          </div>

          {/* Stepper Dots Indicator */}
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  s === step
                    ? "w-7 bg-primary"
                    : s < step
                    ? "w-2.5 bg-primary/40"
                    : "w-2.5 bg-muted"
                )}
              />
            ))}
          </div>
        </div>

        {/* ── 2. Scrollable Body ── */}
        <div className="flex-1 overflow-y-auto scrollbar-hide relative">
          <Form {...form}>
            <form id="create-app-form" onSubmit={form.handleSubmit(onSubmit)}>
              <AnimatePresence mode="wait">
                {step === 1 && (
                  /* ── STEP 1: STUDENT DETAILS ── */
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="p-6 space-y-6"
                  >
                    {/* Student Name */}
                    <FormField
                      control={form.control}
                      name="studentName"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Student Name *
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Input
                                placeholder="e.g. John Doe"
                                className="h-12 border-none bg-transparent px-4 py-2 text-sm font-medium focus-visible:ring-0"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Destination Country */}
                    <FormField
                      control={form.control}
                      name="destinationCountry"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Destination Country *
                          </Label>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="h-12 bg-muted/40 border-none border-b-2 border-transparent focus:border-primary rounded-t-md px-4 text-sm font-medium">
                                <SelectValue placeholder="Select country" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                              <SelectItem value="United States">United States</SelectItem>
                              <SelectItem value="Canada">Canada</SelectItem>
                              <SelectItem value="Australia">Australia</SelectItem>
                              <SelectItem value="Germany">Germany</SelectItem>
                              <SelectItem value="Ireland">Ireland</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>
                )}

                {step === 2 && (
                  /* ── STEP 2: ACADEMIC PROGRAM ── */
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="p-6 space-y-6"
                  >
                    {/* Institution / University */}
                    <FormField
                      control={form.control}
                      name="university"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Institution / University *
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Input
                                placeholder="e.g. University of Hertfordshire"
                                className="h-12 border-none bg-transparent px-4 py-2 text-sm font-medium focus-visible:ring-0"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Campus */}
                    <FormField
                      control={form.control}
                      name="campus"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Campus Location
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Input
                                placeholder="e.g. College Lane Campus"
                                className="h-12 border-none bg-transparent px-4 py-2 text-sm font-medium focus-visible:ring-0"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Study Level */}
                      <FormField
                        control={form.control}
                        name="studyLevel"
                        render={({ field }) => (
                          <FormItem className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">
                              Study Level *
                            </Label>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="h-12 bg-muted/40 border-none border-b-2 border-transparent focus:border-primary rounded-t-md px-4 text-sm font-medium">
                                  <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Undergraduate">Undergraduate (Bachelor)</SelectItem>
                                <SelectItem value="Postgraduate">Postgraduate (Master's)</SelectItem>
                                <SelectItem value="Doctorate">Doctorate (PhD)</SelectItem>
                                <SelectItem value="Foundation">Foundation / Pathway</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Program Name */}
                      <FormField
                        control={form.control}
                        name="program"
                        render={({ field }) => (
                          <FormItem className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">
                              Program Name *
                            </Label>
                            <FormControl>
                              <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                                <Input
                                  placeholder="e.g. MSc Data Science"
                                  className="h-12 border-none bg-transparent px-4 py-2 text-sm font-medium focus-visible:ring-0"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  /* ── STEP 3: INTAKE & STATUS ── */
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="p-6 space-y-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Intake Month */}
                      <FormField
                        control={form.control}
                        name="intakeMonth"
                        render={({ field }) => (
                          <FormItem className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">
                              Intake Month *
                            </Label>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="h-12 bg-muted/40 border-none border-b-2 border-transparent focus:border-primary rounded-t-md px-4 text-sm font-medium">
                                  <SelectValue placeholder="Select month" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="January">January</SelectItem>
                                <SelectItem value="May">May</SelectItem>
                                <SelectItem value="September">September</SelectItem>
                                <SelectItem value="October">October</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Intake Year */}
                      <FormField
                        control={form.control}
                        name="intakeYear"
                        render={({ field }) => (
                          <FormItem className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">
                              Intake Year *
                            </Label>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="h-12 bg-muted/40 border-none border-b-2 border-transparent focus:border-primary rounded-t-md px-4 text-sm font-medium">
                                  <SelectValue placeholder="Select year" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="2026">2026</SelectItem>
                                <SelectItem value="2027">2027</SelectItem>
                                <SelectItem value="2028">2028</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Application Owner */}
                    <FormField
                      control={form.control}
                      name="applicationOwner"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Application Owner / Assigned Officer
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Input
                                placeholder="e.g. Senior Counselor"
                                className="h-12 border-none bg-transparent px-4 py-2 text-sm font-medium focus-visible:ring-0"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Initial Stage */}
                    <FormField
                      control={form.control}
                      name="stage"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Initial Stage
                          </Label>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="h-12 bg-muted/40 border-none border-b-2 border-transparent focus:border-primary rounded-t-md px-4 text-sm font-medium">
                                <SelectValue placeholder="Select stage" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Preparing Documents">Preparing Documents</SelectItem>
                              <SelectItem value="Submitted to University">Submitted to University</SelectItem>
                              <SelectItem value="Under Assessment">Under Assessment</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </Form>
        </div>

        {/* ── 3. Pinned Footer ── */}
        <div className="shrink-0 p-4 border-t border-muted bg-background/80 backdrop-blur flex justify-between items-center">
          {/* Left Action Button */}
          {step === 1 ? (
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="rounded-full"
            >
              Cancel
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((s) => s - 1)}
              className="rounded-full gap-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}

          {/* Right Action Button */}
          {step < 3 ? (
            <Button
              type="button"
              onClick={handleNextStep}
              className="rounded-full font-semibold px-6 gap-2"
            >
              Next Step <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              form="create-app-form"
              disabled={isSubmitting}
              className="rounded-full font-semibold px-6 gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" /> Submit Application
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
