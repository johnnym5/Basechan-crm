"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Edit as EditIcon, Loader2 } from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import { useStudents } from "@/hooks/useStudents";
import { useInstitutes } from "@/hooks/useInstitutes";
import type { Application } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    MaterialPopUpCard,
    MaterialPopUpCardContent,
    MaterialPopUpCardHeader,
    MaterialPopUpCardTitle,
    MaterialPopUpCardDescription,
    MaterialPopUpCardBody,
    MaterialPopUpCardFooter,
} from "@/components/ui/material-pop-up-card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApplicationWithStudentInfo } from "./columns";

const editApplicationSchema = z.object({
    destinationCountry: z.string().min(1, "Destination country is required."),
    institution: z.string().min(1, "Institution is required."),
    campus: z.string().min(1, "Campus is required."),
    studyLevel: z.string().min(1, "Study level is required."),
    program: z.string().min(1, "Program is required."),
    intakeMonth: z.string().min(1, "Intake month is required."),
    intakeYear: z.string().min(1, "Intake year is required."),
});

type EditApplicationValues = z.infer<typeof editApplicationSchema>;

const COUNTRIES = ["United Kingdom", "United States", "Canada", "Australia", "Ireland", "Germany", "Netherlands", "France", "New Zealand", "Singapore", "Malaysia", "UAE", "Saudi Arabia", "South Africa", "India"].map((c) => ({ value: c, label: c }));
const STUDY_LEVELS = [{ value: "Foundation", label: "Foundation" }, { value: "Pre-sessional", label: "Pre-sessional" }, { value: "Diploma", label: "Diploma / HND" }, { value: "Bachelor", label: "Bachelor's Degree" }, { value: "Postgraduate Certificate", label: "Postgraduate Certificate" }, { value: "Master", label: "Master's Degree" }, { value: "PhD", label: "PhD / Doctorate" }, { value: "MBA", label: "MBA" }];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m) => ({ value: m, label: m }));
const currentYear = new Date().getFullYear();
const YEARS = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2].map((y) => ({ value: String(y), label: String(y) }));

interface EditApplicationDialogProps {
    application: ApplicationWithStudentInfo | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: (studentId: string, updatedApp: Application) => Promise<void>;
}

function M3Select({ field, placeholder, options, disabled }: { field: { onChange: (v: string) => void; value: string }; placeholder: string; options: { value: string; label: string }[]; disabled?: boolean; }) {
    return (
        <Select onValueChange={field.onChange} value={field.value} disabled={disabled}>
            <FormControl><SelectTrigger className="h-14 rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-sm font-medium focus:border-b-2 focus:border-primary focus:ring-0"><SelectValue placeholder={placeholder} /></SelectTrigger></FormControl>
            <SelectContent className="max-h-60">{options.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent>
        </Select>
    );
}

export function EditApplicationDialog({ application, isOpen, onClose, onUpdate }: EditApplicationDialogProps) {
    const [step, setStep] = React.useState(0);
    const [direction, setDirection] = React.useState(1);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const { toast } = useToast();
    const { institutes } = useInstitutes();

    const form = useForm<EditApplicationValues>({
        resolver: zodResolver(editApplicationSchema),
    });

    React.useEffect(() => {
        if (application) {
            const [intakeMonth, intakeYear] = application.intake.split(' ');
            const institute = institutes.find(i => i.name === application.university);
            form.reset({
                destinationCountry: application.destinationCountry,
                institution: institute?.id || application.university,
                campus: application.campus,
                studyLevel: application.studyLevel,
                program: application.program,
                intakeMonth,
                intakeYear,
            });
        }
    }, [application, form, institutes]);

    React.useEffect(() => {
        if (!isOpen) {
            setStep(0);
            setDirection(1);
        }
    }, [isOpen]);

    const selectedInstitutionId = form.watch("institution");
    const selectedInstitution = institutes.find((i) => i.id === selectedInstitutionId);
    const campusOptions = selectedInstitution ? [{ value: selectedInstitution.city, label: `${selectedInstitution.city} Campus` }, ...(selectedInstitution.address ? [{ value: selectedInstitution.address, label: selectedInstitution.address }] : [])] : [{ value: "Main Campus", label: "Main Campus" }];
    const programOptions = selectedInstitution?.programmes?.length ? selectedInstitution.programmes.map((p: any) => ({ value: typeof p === "string" ? p : p.name || p.title || "Programme", label: typeof p === "string" ? p : p.name || p.title || "Programme" })) : [];

    const step1Fields: (keyof EditApplicationValues)[] = ["destinationCountry", "institution", "campus"];

    const nextStep = async () => {
        const isValid = await form.trigger(step1Fields);
        if (isValid) {
            setDirection(1);
            setStep(1);
        }
    };

    const prevStep = () => {
        setDirection(-1);
        setStep(0);
    };

    const onSubmit = async (data: EditApplicationValues) => {
        if (!application) return;
        setIsSubmitting(true);
        try {
            const institution = institutes.find((i) => i.id === data.institution);
            const updatedApp: Application = {
                ...application,
                ...data,
                university: institution?.name ?? data.institution,
                intake: `${data.intakeMonth} ${data.intakeYear}`,
                updatedAt: Date.now(),
            };
            await onUpdate(application.studentId, updatedApp);
            onClose();
        } catch (error: any) {
            console.error("[EditApplicationDialog] Submit error:", error);
            toast({ variant: "destructive", title: "Update Failed", description: error?.message || "Could not save the application. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const carouselVariants = {
        enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({ x: dir < 0 ? "100%" : "-100%", opacity: 0 }),
    };

    const selectedCountry = form.watch("destinationCountry");
    const filteredInstitutes = selectedCountry ? institutes.filter((i) => i.country?.toLowerCase() === selectedCountry.toLowerCase()) : institutes;
    const institutionOptions = filteredInstitutes.map((i) => ({ value: i.id, label: `${i.name}${i.city ? ` — ${i.city}` : ""}` }));

    return (
        <MaterialPopUpCard open={isOpen} onOpenChange={onClose}>
            <MaterialPopUpCardContent size="md" className="p-0">
                <MaterialPopUpCardHeader>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[22px] bg-secondary/20 text-secondary-foreground"><EditIcon className="h-6 w-6" /></div>
                    <MaterialPopUpCardTitle>Edit Application</MaterialPopUpCardTitle>
                    <MaterialPopUpCardDescription>For {application?.studentName}</MaterialPopUpCardDescription>
                </MaterialPopUpCardHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <MaterialPopUpCardBody className="relative h-[55vh] overflow-hidden">
                            <AnimatePresence initial={false} custom={direction} mode="wait">
                                <motion.div key={step} custom={direction} variants={carouselVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute w-full px-6 py-2">
                                    {step === 0 ? (
                                        <div className="space-y-5">
                                            <FormField control={form.control} name="destinationCountry" render={({ field }) => (<FormItem><FormLabel>Destination Country</FormLabel><M3Select field={field} placeholder="Select country" options={COUNTRIES} /><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="institution" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Institution</FormLabel>
                                                    {institutionOptions.length === 0 && selectedCountry ? (
                                                        <FormControl><Input placeholder="Enter institution name" {...field} className="h-14 rounded-t-lg rounded-b-none border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-sm font-medium" /></FormControl>
                                                    ) : (
                                                        <M3Select field={field} placeholder="Select institution" options={institutionOptions} />
                                                    )}
                                                    <FormMessage />
                                                </FormItem>
                                            )} />
                                            <FormField control={form.control} name="campus" render={({ field }) => (<FormItem><FormLabel>Campus</FormLabel><M3Select field={field} placeholder="Select campus" options={campusOptions} /><FormMessage /></FormItem>)} />
                                        </div>
                                    ) : (
                                        <div className="space-y-5">
                                            <FormField control={form.control} name="studyLevel" render={({ field }) => (<FormItem><FormLabel>Study Level</FormLabel><M3Select field={field} placeholder="Select level" options={STUDY_LEVELS} /><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="program" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Programme</FormLabel>
                                                    {programOptions.length > 0 ? (
                                                        <M3Select field={field} placeholder="Select programme" options={programOptions} />
                                                    ) : (
                                                        <FormControl><Input placeholder="e.g. MSc Computer Science" {...field} className="h-14 rounded-t-lg rounded-b-none border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-sm font-medium" /></FormControl>
                                                    )}
                                                    <FormMessage />
                                                </FormItem>
                                            )} />
                                            <div className="grid grid-cols-2 gap-4">
                                                <FormField control={form.control} name="intakeMonth" render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Intake Month</FormLabel>
                                                        <M3Select field={field} placeholder="Month" options={MONTHS} />
                                                        <FormMessage />
                                                    </FormItem>
                                                )} />
                                                <FormField control={form.control} name="intakeYear" render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Intake Year</FormLabel>
                                                        <M3Select field={field} placeholder="Year" options={YEARS} />
                                                        <FormMessage />
                                                    </FormItem>
                                                )} />
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </MaterialPopUpCardBody>

                        <MaterialPopUpCardFooter>
                            {step === 0 ? (
                                <>
                                    <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                                    <Button type="button" className="rounded-full" onClick={nextStep}>Next <ArrowRight className="ml-2 h-4 w-4" /></Button>
                                </>
                            ) : (
                                <>
                                    <Button type="button" variant="ghost" onClick={prevStep}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
                                    <Button type="submit" className="rounded-full font-bold" disabled={isSubmitting}>
                                        {isSubmitting ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>) : "Save Changes"}
                                    </Button>
                                </>
                            )}
                        </MaterialPopUpCardFooter>
                    </form>
                </Form>
            </MaterialPopUpCardContent>
        </MaterialPopUpCard>
    );
}