"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Edit as EditIcon, Loader2, CalendarIcon } from "lucide-react";
import { format } from 'date-fns';

import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
    MaterialPopUpCard,
    MaterialPopUpCardContent,
    MaterialPopUpCardHeader,
    MaterialPopUpCardTitle,
    MaterialPopUpCardDescription,
    MaterialPopUpCardBody,
    MaterialPopUpCardFooter,
} from "@/components/ui/material-pop-up-card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Lead } from "./columns";
import { useSettingsStore } from "@/store/useSettingsStore";
import { GoogleInput } from "@/components/ui/google-input";
import { GoogleSelect } from "@/app/dashboard/leads-management/google-select";

const editLeadSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().optional(),
    email: z.string().email('A valid email is required'),
    mobile: z.string().min(10, 'A valid mobile number is required'),
    birthday: z.date().optional(),
    gender: z.string().optional(),
    country: z.string().min(1, 'Country is required'),
    state: z.string().optional(),
    city: z.string().optional(),
    highestEducation: z.string().optional(),
    areaOfInterest: z.string().optional(),
    testscore: z.string().optional(),
    destinationCountry: z.string().min(1, 'Destination country is required'),
    source: z.string().min(1, 'Lead source is required'),
    comment: z.string().optional(),
});

type EditLeadValues = z.infer<typeof editLeadSchema>;

interface EditLeadDialogProps {
    lead: Lead | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onLeadUpdate: (updatedLead: Lead) => void;
}

export function EditLeadDialog({ lead, open, onOpenChange, onLeadUpdate }: EditLeadDialogProps) {
    const [step, setStep] = React.useState(0);
    const [direction, setDirection] = React.useState(1);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const { toast } = useToast();
    const { destinationCountries, utmSources, studyLevels } = useSettingsStore();

    const form = useForm<EditLeadValues>({
        resolver: zodResolver(editLeadSchema),
    });

    React.useEffect(() => {
        if (lead) {
            const [firstName, ...lastNameParts] = lead.name.split(' ');
            form.reset({
                firstName: lead.firstName || firstName,
                lastName: lead.lastName || lastNameParts.join(' '),
                email: lead.email,
                mobile: lead.mobile || '',
                birthday: lead.birthday,
                gender: lead.gender || '',
                country: lead.country || '',
                state: lead.state || '',
                city: lead.city || '',
                highestEducation: lead.highestEducation || '',
                areaOfInterest: lead.areaOfInterest || '',
                testscore: lead.testscore || '',
                destinationCountry: lead.destinationCountry || '',
                source: lead.source,
                comment: lead.comment || '',
            });
        }
    }, [lead, form]);

    React.useEffect(() => {
        if (!open) {
            setStep(0);
            setDirection(1);
        }
    }, [open]);

    const stepFields: (keyof EditLeadValues)[][] = [
        ["firstName", "email", "mobile"],
        ["country"],
        ["destinationCountry", "source"],
    ];

    const handleNext = async () => {
        const isValid = await form.trigger(stepFields[step]);
        if (isValid) {
            setDirection(1);
            setStep(s => s + 1);
        }
    };

    const handlePrev = () => {
        setDirection(-1);
        setStep(s => s - 1);
    };

    const onSubmit = async (data: EditLeadValues) => {
        if (!lead) return;
        setIsSubmitting(true);
        try {
            const updatedLead: Lead = {
                ...lead,
                ...data,
                name: `${data.firstName} ${data.lastName || ''}`.trim(),
            };
            onLeadUpdate(updatedLead);
        } catch (error: any) {
            console.error("[EditLeadDialog] Submit error:", error);
            toast({ variant: "destructive", title: "Update Failed", description: error?.message || "Could not save the lead. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const carouselVariants = {
        enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({ x: dir < 0 ? "100%" : "-100%", opacity: 0 }),
    };

    const stepTitles = ['Personal & Contact Info', 'Location', 'Academic Intent & Tracking'];

    return (
        <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
            <MaterialPopUpCardContent size="md" className="p-0">
                <MaterialPopUpCardHeader>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[22px] bg-secondary/20 text-secondary-foreground"><EditIcon className="h-6 w-6" /></div>
                    <MaterialPopUpCardTitle>Edit Lead Profile</MaterialPopUpCardTitle>
                    <MaterialPopUpCardDescription>For {lead?.name}</MaterialPopUpCardDescription>
                </MaterialPopUpCardHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <MaterialPopUpCardBody className="relative h-[60vh] overflow-hidden">
                            <div className="px-6 pt-2 pb-4 border-b border-outline-variant">
                                <p className="text-sm font-medium text-on-surface-variant">
                                    Step {step + 1} of {stepTitles.length}: {stepTitles[step]}
                                </p>
                            </div>
                            <AnimatePresence initial={false} custom={direction} mode="wait">
                                <motion.div key={step} custom={direction} variants={carouselVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute w-full px-6 py-6">
                                    {step === 0 && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                                            <FormField name="firstName" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="First Name *" id="firstName" {...field} /><FormMessage /></FormItem>)} />
                                            <FormField name="lastName" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Last Name" id="lastName" {...field} /><FormMessage /></FormItem>)} />
                                            <FormField name="email" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><GoogleInput label="Email *" id="email" type="email" {...field} /><FormMessage /></FormItem>)} />
                                            <FormField name="mobile" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Mobile *" id="mobile" type="tel" {...field} /><FormMessage /></FormItem>)} />
                                            <FormField name="birthday" control={form.control} render={({ field }) => (
                                                <FormItem className="flex flex-col pt-2"><div className="group relative"><Label className="absolute left-4 -top-2 text-xs font-medium text-muted-foreground">Birthday</Label><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn('h-14 w-full rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-base font-normal text-left', !field.value && 'text-muted-foreground')}>{field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover></div><FormMessage /></FormItem>
                                            )} />
                                            <FormField name="gender" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Gender" placeholder="Select..." items={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }]} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                        </div>
                                    )}
                                    {step === 1 && (
                                        <div className="space-y-6">
                                            <FormField name="country" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Country *" placeholder="Select country..." items={destinationCountries} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                            <FormField name="state" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="State" id="state" {...field} /><FormMessage /></FormItem>)} />
                                            <FormField name="city" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="City" id="city" {...field} /><FormMessage /></FormItem>)} />
                                        </div>
                                    )}
                                    {step === 2 && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                                            <FormField name="highestEducation" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Highest Education" placeholder="Select..." items={studyLevels} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                            <FormField name="areaOfInterest" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Area of Interest" id="areaOfInterest" {...field} /><FormMessage /></FormItem>)} />
                                            <FormField name="testscore" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Test Score (e.g., IELTS 7.0)" id="testscore" {...field} /><FormMessage /></FormItem>)} />
                                            <FormField name="destinationCountry" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Destination Country *" placeholder="Select..." items={destinationCountries} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                            <FormField name="source" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><GoogleSelect label="Lead Source *" placeholder="Select source..." items={utmSources} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                            <FormField name="comment" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><Label className="text-sm font-medium text-on-surface-variant ml-1">Comment</Label><Textarea placeholder="Add a comment..." {...field} className="bg-muted/30" /><FormMessage /></FormItem>)} />
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </MaterialPopUpCardBody>

                        <MaterialPopUpCardFooter>
                            {step > 0 && <Button type="button" variant="ghost" onClick={handlePrev}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>}
                            <div className="flex-1" />
                            {step < 2 && <Button type="button" className="rounded-full" onClick={handleNext}>Next <ArrowRight className="ml-2 h-4 w-4" /></Button>}
                            {step === 2 && <Button type="submit" className="rounded-full font-bold" disabled={isSubmitting}>{isSubmitting ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>) : "Save Changes"}</Button>}
                        </MaterialPopUpCardFooter>
                    </form>
                </Form>
            </MaterialPopUpCardContent>
        </MaterialPopUpCard>
    );
}