"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, ArrowRight, ArrowLeft, FilePlus2, Loader2 } from "lucide-react";
import { Plus, ArrowRight, ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/useUIStore";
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
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// ── Zod Schema ──────────────────────────────────────────────────────────────
// 1. Zod Schema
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

// ── Static lookup data ───────────────────────────────────────────────────────
const COUNTRIES = [
    "United Kingdom", "United States", "Canada", "Australia", "Ireland",
    "Germany", "Netherlands", "France", "New Zealand", "Singapore",
    "Malaysia", "UAE", "Saudi Arabia", "South Africa", "India",
].map((c) => ({ value: c, label: c }));
// Mock data for dropdowns
const mockStudents = [{ id: 'stud-1', name: 'Alice Johnson' }, { id: 'stud-2', name: 'Bob Williams' }];
const mockCountries = [{ value: 'uk', label: 'United Kingdom' }, { value: 'usa', label: 'United States' }, { value: 'ca', label: 'Canada' }];
const mockInstitutions = [{ value: 'u-of-t', label: 'University of Toronto' }, { value: 'ucla', label: 'UCLA' }];
const mockCampuses = [{ value: 'st-george', label: 'St. George' }, { value: 'scarborough', label: 'Scarborough' }];
const mockStudyLevels = [{ value: 'bachelor', label: 'Bachelor\'s Degree' }, { value: 'master', label: 'Master\'s Degree' }];
const mockPrograms = [{ value: 'cs', label: 'Computer Science' }, { value: 'eng', label: 'Engineering' }];
const mockMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const mockYears = [new Date().getFullYear(), new Date().getFullYear() + 1, new Date().getFullYear() + 2].map(String);

const STUDY_LEVELS = [
    { value: "Foundation", label: "Foundation" },
    { value: "Pre-sessional", label: "Pre-sessional" },
    { value: "Diploma", label: "Diploma / HND" },
    { value: "Bachelor", label: "Bachelor's Degree" },
    { value: "Postgraduate Certificate", label: "Postgraduate Certificate" },
    { value: "Master", label: "Master's Degree" },
    { value: "PhD", label: "PhD / Doctorate" },
    { value: "MBA", label: "MBA" },
];

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
].map((m) => ({ value: m, label: m }));

const currentYear = new Date().getFullYear();
const YEARS = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2].map((y) => ({
    value: String(y),
    label: String(y),
}));

// ── Props ────────────────────────────────────────────────────────────────────
interface CreateApplicationFormProps {
    isOpen: boolean;
    onClose: () => void;
}

// ── Reusable M3-styled Select ────────────────────────────────────────────────
function M3Select({
    field,
    placeholder,
    options,
    disabled,
}: {
    field: { onChange: (v: string) => void; value: string };
    placeholder: string;
    options: { value: string; label: string }[];
    disabled?: boolean;
}) {
    return (
        <Select onValueChange={field.onChange} value={field.value} disabled={disabled}>
            <FormControl>
                <SelectTrigger className="h-14 rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-sm font-medium focus:border-b-2 focus:border-primary focus:ring-0">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
            </FormControl>
            <SelectContent className="max-h-60">
                {options.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

// ── Component ────────────────────────────────────────────────────────────────
export function CreateApplicationForm({ isOpen, onClose }: CreateApplicationFormProps) {
    const [step, setStep] = React.useState(0);
    const [direction, setDirection] = React.useState(1);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const { toast } = useToast();
    const { students } = useStudents();
    const { institutes } = useInstitutes();
    const { updateStudent } = useStudents();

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

    // Reset form when dialog closes
    React.useEffect(() => {
        if (!isOpen) {
            form.reset();
            setStep(0);
            setDirection(1);
        }
    }, [isOpen, form]);
    const step1Fields: (keyof CreateApplicationValues)[] = ["studentId", "destinationCountry", "institution", "campus"];

    // Derive campus options from selected institution
    const selectedInstitutionId = form.watch("institution");
    const selectedInstitution = institutes.find((i) => i.id === selectedInstitutionId);
    const campusOptions: { value: string; label: string }[] = selectedInstitution
        ? [
              { value: selectedInstitution.city, label: `${selectedInstitution.city} Campus` },
              ...(selectedInstitution.address
                  ? [{ value: selectedInstitution.address, label: selectedInstitution.address }]
                  : []),
          ]
        : [{ value: "Main Campus", label: "Main Campus" }];

    // Programme options from selected institution
    const programOptions: { value: string; label: string }[] =
        selectedInstitution?.programmes?.length
            ? selectedInstitution.programmes.map((p: any) => ({
                  value: typeof p === "string" ? p : p.name || p.title || "Programme",
                  label: typeof p === "string" ? p : p.name || p.title || "Programme",
              }))
            : [];

    const step1Fields: (keyof CreateApplicationValues)[] = [
        "studentId",
        "destinationCountry",
        "institution",
        "campus",
    ];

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
            const student = students.find((s) => s.id === data.studentId);
            if (!student) throw new Error("Student not found.");
    const onSubmit = (data: CreateApplicationValues) => {
        console.log("Application Payload:", data);
        toast({
            title: "Application Submitted",
            description: "The new application has been successfully created.",
        });
        onClose();
    };

            const institution = institutes.find((i) => i.id === data.institution);
    const M3Select = ({ field, placeholder, options }: { field: any; placeholder: string; options: { value: string; label: string }[] }) => (
        <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
                <SelectTrigger className="h-14 rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-base font-medium focus:border-b-2 focus:border-primary focus:ring-0">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
            </FormControl>
            <SelectContent>
                {options.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    );

            const newApp: Application = {
                id: crypto.randomUUID(),
                university: institution?.name ?? data.institution,
                program: data.program,
                status: "Pending",
                stage: "Started & Submitted For Options",
                campus: data.campus,
                studyLevel: data.studyLevel,
                intake: `${data.intakeMonth} ${data.intakeYear}`,
                destinationCountry: data.destinationCountry,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };

            const existingApps = student.applications ?? [];
            await updateStudent(student.id, {
                applications: [...existingApps, newApp],
                // Also update student's top-level destination and study level if not set
                destinationCountry: student.destinationCountry || data.destinationCountry,
                studyLevel: student.studyLevel || data.studyLevel,
                university: student.university || institution?.name || data.institution,
                program: student.program || data.program,
                intake: student.intake || `${data.intakeMonth} ${data.intakeYear}`,
            });

            toast({
                title: "Application Created",
                description: `New application for ${student.name} at ${institution?.name ?? data.institution} has been registered.`,
            });
            onClose();
        } catch (error: any) {
            console.error("[CreateApplicationForm] Submit error:", error);
            toast({
                variant: "destructive",
                title: "Submission Failed",
                description: error?.message || "Could not save the application. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const carouselVariants = {
        enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
        enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({ x: dir < 0 ? "100%" : "-100%", opacity: 0 }),
        exit: (direction: number) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0 }),
    };

    // Flatten students for the dropdown
    const studentOptions = students.map((s) => ({
        value: s.id,
        label: `${s.name} — ${s.email}`,
    }));

    // Flatten institutes for the dropdown, filtered by destination country
    const selectedCountry = form.watch("destinationCountry");
    const filteredInstitutes = selectedCountry
        ? institutes.filter(
              (i) => i.country?.toLowerCase() === selectedCountry.toLowerCase()
          )
        : institutes;
    const institutionOptions = filteredInstitutes.map((i) => ({
        value: i.id,
        label: `${i.name}${i.city ? ` — ${i.city}` : ""}`,
    }));

    return (
        <MaterialPopUpCard open={isOpen} onOpenChange={onClose}>
            <MaterialPopUpCardContent size="md" className="p-0">
                <MaterialPopUpCardHeader>
                    {/* M3 Icon chip */}
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[22px] bg-[#EADDFF] text-[#4F378B]">
                        <FilePlus2 className="h-6 w-6" />
                    </div>
                    <MaterialPopUpCardTitle>New Application</MaterialPopUpCardTitle>
                    <MaterialPopUpCardDescription>
                        Step {step + 1} of 2 —{" "}
                        {step === 0
                            ? "Student & University Details"
                            : "Programme & Intake Information"}
                        Step {step + 1} of 2: {step === 0 ? "Student & University Details" : "Program & Intake Information"}
                    </MaterialPopUpCardDescription>
                    {/* Step indicator pills */}
                    <div className="mt-3 flex gap-2">
                        {[0, 1].map((s) => (
                            <div
                                key={s}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                    s <= step
                                        ? "w-8 bg-primary"
                                        : "w-4 bg-muted-foreground/25"
                                }`}
                            />
                        ))}
                    </div>
                </MaterialPopUpCardHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <MaterialPopUpCardBody className="relative h-[55vh] overflow-hidden">
                        <MaterialPopUpCardBody className="h-[55vh] overflow-hidden relative">
                            <AnimatePresence initial={false} custom={direction} mode="wait">
                                <motion.div
                                    key={step}
                                    custom={direction}
                                    variants={carouselVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    className="absolute w-full px-6 py-2"
                                    className="absolute w-full px-6"
                                >
                                    {step === 0 ? (
                                        <div className="space-y-5">
                                            {/* Student selector */}
                                            <FormField
                                                control={form.control}
                                                name="studentId"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <div className="flex items-center justify-between mb-1">
                                                            <FormLabel>Student</FormLabel>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-auto px-2 py-1 text-xs font-bold text-primary hover:bg-primary/10"
                                                                onClick={() =>
                                                                    useUIStore
                                                                        .getState()
                                                                        .openModal("add-lead")
                                                                }
                                                            >
                                                                <Plus className="mr-1 h-3 w-3" />
                                                                Add Student
                                                            </Button>
                                                        </div>
                                                        <M3Select
                                                            field={field}
                                                            placeholder="Select a student"
                                                            options={studentOptions}
                                                        />
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                        <div className="space-y-6">
                                            <FormField control={form.control} name="studentId" render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between mb-1">
                                                        <FormLabel>Student</FormLabel>
                                                        <Button type="button" variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs font-bold text-primary hover:bg-primary/10" onClick={() => useUIStore.getState().openModal('add-lead')}>
                                                            <Plus className="mr-1 h-3 w-3" /> Add Student
                                                        </Button>
                                                    </div>
                                                    <M3Select field={field} placeholder="Select a student" options={mockStudents.map(s => ({ value: s.id, label: s.name }))} />
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                            />

                                            {/* Destination country */}
                                            <FormField
                                                control={form.control}
                                                name="destinationCountry"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Destination Country</FormLabel>
                                                        <M3Select
                                                            field={field}
                                                            placeholder="Select country"
                                                            options={COUNTRIES}
                                                        />
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {/* Institution — filtered by country */}
                                            <FormField
                                                control={form.control}
                                                name="institution"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Institution</FormLabel>
                                                        {institutionOptions.length === 0 ? (
                                                            <div className="flex h-14 items-center rounded-t-lg border-b border-input bg-muted/30 px-4 text-sm text-muted-foreground">
                                                                {selectedCountry
                                                                    ? "No institutions found for selected country — type to add manually"
                                                                    : "Select a destination country first"}
                                                            </div>
                                                        ) : (
                                                            <M3Select
                                                                field={field}
                                                                placeholder="Select institution"
                                                                options={institutionOptions}
                                                            />
                                                        )}
                                                        {/* Manual institution input when none found */}
                                                        {institutionOptions.length === 0 &&
                                                            selectedCountry && (
                                                                <FormControl>
                                                                    <Input
                                                                        placeholder="Enter institution name"
                                                                        value={field.value}
                                                                        onChange={(e) =>
                                                                            field.onChange(
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        className="h-10 rounded-lg border bg-muted/30 px-4 text-sm"
                                                                    />
                                                                </FormControl>
                                                            )}
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {/* Campus */}
                                            <FormField
                                                control={form.control}
                                                name="campus"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Campus</FormLabel>
                                                        <M3Select
                                                            field={field}
                                                            placeholder="Select campus"
                                                            options={campusOptions}
                                                        />
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField control={form.control} name="destinationCountry" render={({ field }) => (<FormItem><FormLabel>Destination country</FormLabel><M3Select field={field} placeholder="Select country" options={mockCountries} /><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="institution" render={({ field }) => (<FormItem><FormLabel>Institution</FormLabel><M3Select field={field} placeholder="Select institution" options={mockInstitutions} /><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="campus" render={({ field }) => (<FormItem><FormLabel>Campus</FormLabel><M3Select field={field} placeholder="Select campus" options={mockCampuses} /><FormMessage /></FormItem>)} />
                                        </div>
                                    ) : (
                                        <div className="space-y-5">
                                            {/* Study level */}
                                            <FormField
                                                control={form.control}
                                                name="studyLevel"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Study Level</FormLabel>
                                                        <M3Select
                                                            field={field}
                                                            placeholder="Select level"
                                                            options={STUDY_LEVELS}
                                                        />
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {/* Programme — from institution data or free text */}
                                            <FormField
                                                control={form.control}
                                                name="program"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Programme</FormLabel>
                                                        {programOptions.length > 0 ? (
                                                            <M3Select
                                                                field={field}
                                                                placeholder="Select programme"
                                                                options={programOptions}
                                                            />
                                                        ) : (
                                                            <FormControl>
                                                                <Input
                                                                    placeholder="e.g. MSc Computer Science"
                                                                    value={field.value}
                                                                    onChange={(e) =>
                                                                        field.onChange(e.target.value)
                                                                    }
                                                                    className="h-14 rounded-t-lg rounded-b-none border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-sm font-medium"
                                                                />
                                                            </FormControl>
                                                        )}
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {/* Intake month & year */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <FormField
                                                    control={form.control}
                                                    name="intakeMonth"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Intake Month</FormLabel>
                                                            <M3Select
                                                                field={field}
                                                                placeholder="Month"
                                                                options={MONTHS}
                                                            />
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                <FormField
                                                    control={form.control}
                                                    name="intakeYear"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Intake Year</FormLabel>
                                                            <M3Select
                                                                field={field}
                                                                placeholder="Year"
                                                                options={YEARS}
                                                            />
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </div>
                                        <div className="space-y-6">
                                            <FormField control={form.control} name="studyLevel" render={({ field }) => (<FormItem><FormLabel>Study level</FormLabel><M3Select field={field} placeholder="Select level" options={mockStudyLevels} /><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="program" render={({ field }) => (<FormItem><FormLabel>Program</FormLabel><M3Select field={field} placeholder="Select program" options={mockPrograms} /><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="intakeMonth" render={({ field }) => (<FormItem><FormLabel>Intake month</FormLabel><M3Select field={field} placeholder="Select month" options={mockMonths.map(m => ({ value: m.toLowerCase(), label: m }))} /><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="intakeYear" render={({ field }) => (<FormItem><FormLabel>Intake year</FormLabel><M3Select field={field} placeholder="Select year" options={mockYears.map(y => ({ value: y, label: y }))} /><FormMessage /></FormItem>)} />
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </MaterialPopUpCardBody>

                        <MaterialPopUpCardFooter>
                            {step === 0 ? (
                                <>
                                    <Button type="button" variant="ghost" onClick={onClose}>
                                        Cancel
                                    </Button>
                                    <Button
                                        type="button"
                                        className="rounded-full"
                                        onClick={nextStep}
                                    >
                                    <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                                    <Button type="button" className="rounded-full" onClick={nextStep}>
                                        Next <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button type="button" variant="ghost" onClick={prevStep}>
                                        <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="rounded-full font-bold"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Saving…
                                            </>
                                        ) : (
                                            "Submit Application"
                                        )}
                                    <Button type="submit" className="rounded-full font-bold">
                                        Submit Application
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