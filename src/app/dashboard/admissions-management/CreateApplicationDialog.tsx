"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Plus as PlusIcon, Loader2 } from "lucide-react";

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
import { useUIStore } from "@/store/useUIStore";

const createApplicationSchema = z.object({
    studentId: z.string().min(1, "Student selection is required."),
    destinationCountry: z.string().min(1, "Destination country is required."),
    institution: z.string().min(1, "Institution is required."),
    campus: z.string().min(1, "Campus is required."),
    studyLevel: z.string().min(1, "Study level is required."),
    program: z.string().min(1, "Program is required."),
    intakeMonth: z.string().min(1, "Intake month is required."),
    intakeYear: z.string().min(1, "Intake year is required."),
});

type CreateApplicationValues = z.infer<typeof createApplicationSchema>;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m) => ({ value: m, label: m }));
const currentYear = new Date().getFullYear();
const YEARS = [currentYear, currentYear + 1, currentYear + 2, currentYear + 3].map((y) => ({ value: String(y), label: String(y) }));

interface CreateApplicationDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (studentId: string, newApp: Omit<Application, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void>;
}

function M3Select({ field, placeholder, options, disabled }: { field: { onChange: (v: string) => void; value: string }; placeholder: string; options: { value: string; label: string }[]; disabled?: boolean; }) {
    return (
        <Select onValueChange={field.onChange} value={field.value} disabled={disabled}>
            <FormControl><SelectTrigger className="h-14 rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-sm font-medium focus:border-b-2 focus:border-primary focus:ring-0"><SelectValue placeholder={placeholder} /></SelectTrigger></FormControl>
            <SelectContent className="max-h-60">{options.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent>
        </Select>
    );
}

export function CreateApplicationDialog({ isOpen, onClose, onCreate }: CreateApplicationDialogProps) {
    const [step, setStep] = React.useState(0);
    const [direction, setDirection] = React.useState(1);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const { toast } = useToast();
    const { students } = useStudents();
    const { institutes } = useInstitutes();
    const openModal = useUIStore((state) => state.openModal);
    const { destinationCountries, studyLevels } = useSettingsStore();

    const form = useForm<CreateApplicationValues>({
        resolver: zodResolver(createApplicationSchema),
        defaultValues: {
            studentId: "",
            destinationCountry: "",
            institution: "",
            campus: "",
            studyLevel: "",
            program: "",
            intakeMonth: "",
            intakeYear: "",
        },
    });

    React.useEffect(() => {
        if (!isOpen) {
            form.reset();
            setStep(0);
            setDirection(1);
        }
    }, [isOpen, form]);

    const selectedInstitutionId = form.watch("institution");
    const selectedInstitution = institutes.find((i) => i.id === selectedInstitutionId);
    const campusOptions = selectedInstitution ? [{ value: selectedInstitution.city, label: `${selectedInstitution.city} Campus` }, ...(selectedInstitution.address ? [{ value: selectedInstitution.address, label: selectedInstitution.address }] : [])] : [{ value: "Main Campus", label: "Main Campus" }];
    const programOptions = selectedInstitution?.programmes?.length ? selectedInstitution.programmes.map((p: any) => ({ value: typeof p === "string" ? p : p.name || p.title || "Programme", label: typeof p === "string" ? p : p.name || p.title || "Programme" })) : [];

    const step1Fields: (keyof CreateApplicationValues)[] = ["studentId", "destinationCountry", "institution", "campus"];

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

    const onSubmit = async (data: CreateApplicationValues) => {
        setIsSubmitting(true);
        try {
            const institution = institutes.find((i) => i.id === data.institution);
            const newApp = {
                destinationCountry: data.destinationCountry,
                university: institution?.name ?? data.institution,
                campus: data.campus,
                studyLevel: data.studyLevel,
                program: data.program,
                intake: `${data.intakeMonth} ${data.intakeYear}`,
            };
            await onCreate(data.studentId, newApp);
            onClose();
        } catch (error: any) {
            console.error("[CreateApplicationDialog] Submit error:", error);
            toast({ variant: "destructive", title: "Creation Failed", description: error?.message || "Could not create the application. Please try again." });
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
    const studentOptions = students.map(s => ({ value: s.id, label: s.name }));

    return (
        <MaterialPopUpCard open={isOpen} onOpenChange={onClose}>
            <MaterialPopUpCardContent size="md" className="p-0">
                <MaterialPopUpCardHeader>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[22px] bg-primary/10 text-primary"><PlusIcon className="h-6 w-6" /></div>
                    <MaterialPopUpCardTitle>New Application</MaterialPopUpCardTitle>
                    <MaterialPopUpCardDescription>
                        Step {step + 1} of 2: {step === 0 ? "Student & University Details" : "Program & Intake Information"}
                    </MaterialPopUpCardDescription>
                </MaterialPopUpCardHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <MaterialPopUpCardBody className="relative h-[55vh] overflow-hidden">
                            <AnimatePresence initial={false} custom={direction} mode="wait">
                                <motion.div key={step} custom={direction} variants={carouselVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute w-full px-6 py-2">
                                    {step === 0 ? (
                                        <div className="space-y-5">
                                            <FormField control={form.control} name="studentId" render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between mb-1">
                                                        <FormLabel>Student</FormLabel>
                                                        <Button type="button" variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs font-bold text-primary hover:bg-primary/10" onClick={() => openModal('add-lead')}>
                                                            <PlusIcon className="mr-1 h-3 w-3" /> Add Student
                                                        </Button>
                                                    </div>
                                                    <M3Select field={field} placeholder="Select a student" options={studentOptions} />
                                                    <FormMessage />
                                                </FormItem>
                                            )} />
                                            <FormField control={form.control} name="destinationCountry" render={({ field }) => (<FormItem><FormLabel>Destination Country</FormLabel><M3Select field={field} placeholder="Select country" options={destinationCountries} /><FormMessage /></FormItem>)} />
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
                                            <FormField control={form.control} name="studyLevel" render={({ field }) => (<FormItem><FormLabel>Study Level</FormLabel><M3Select field={field} placeholder="Select level" options={studyLevels} /><FormMessage /></FormItem>)} />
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
                                        {isSubmitting ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating…</>) : "Create Application"}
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