"use client";

import * as React from 'react';
import { useForm, type FieldName } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CalendarIcon, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { GoogleInput } from '@/components/ui/google-input';
import { GoogleSelect } from '@/components/ui/google-select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';

// Mock data for dropdowns
const mockCountries = [{ value: 'uk', label: 'United Kingdom' }, { value: 'usa', label: 'United States' }, { value: 'ca', label: 'Canada' }];
const mockGenders = [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }];
const mockStudyLevels = [{ value: 'bachelor', label: 'Bachelor\'s Degree' }, { value: 'master', label: 'Master\'s Degree' }];
const mockUtmSources = [{ value: 'website', label: 'Website' }, { value: 'referral', label: 'Referral' }, { value: 'event', label: 'Event' }];

// 1. Zod Schema
export const portalFormSchema = z.object({
    submissionType: z.enum(['inquiry', 'application']),
    // Step 1
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().optional(),
    email: z.string().email('A valid email is required'),
    mobile: z.string().min(10, 'A valid mobile number is required'),
    birthday: z.date().optional(),
    gender: z.string().optional(),

    // Step 2
    country: z.string().min(1, 'Country is required'),
    state: z.string().optional(),
    city: z.string().optional(),

    // Step 3
    highestEducation: z.string().optional(),
    areaOfInterest: z.string().optional(),
    testscore: z.string().optional(),
    destinationCountry: z.string().min(1, 'Destination country is required'),
    utmSource: z.string().min(1, 'UTM source is required'),
    comment: z.string().optional(),
});

type PortalFormValues = z.infer<typeof portalFormSchema>;

const stepFields: (keyof PortalFormValues)[][] = [
    ['firstName', 'email', 'mobile'], // Step 1 required fields
    ['country'], // Step 2 required fields
    ['destinationCountry', 'utmSource'], // Step 3 required fields
];

const stepTitles = ['Personal & Contact Info', 'Location', 'Academic Intent & Tracking'];

interface PortalFormCarouselProps {
    submissionType: 'inquiry' | 'application';
    onSuccess: () => void;
}

export function PortalFormCarousel({ submissionType, onSuccess }: PortalFormCarouselProps) {
    const [step, setStep] = React.useState(0);
    const [direction, setDirection] = React.useState(1);

    const { toast } = useToast();

    const form = useForm<PortalFormValues>({
        resolver: zodResolver(portalFormSchema),
        defaultValues: {
            submissionType,
            firstName: '',
            lastName: '',
            email: '',
            mobile: '+',
            gender: '',
            country: '',
            state: '',
            city: '',
            highestEducation: '',
            areaOfInterest: '',
            testscore: '',
            destinationCountry: '',
            utmSource: '',
            comment: '',
        },
    });

    // Update hidden submissionType field when prop changes
    React.useEffect(() => {
        form.setValue('submissionType', submissionType);
    }, [submissionType, form]);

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

    const onSubmit = async (values: PortalFormValues) => {
        console.log('Submitting portal data:', values);
        toast({
            title: `✅ ${submissionType === 'inquiry' ? 'Inquiry' : 'Application'} Submitted`,
            description: `Thank you, ${values.firstName}. We will be in touch shortly.`,
        });
        onSuccess();
        form.reset();
        setStep(0);
    };

    const variants = {
        enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (direction: number) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0 }),
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full">
                <div className="p-6 border-b border-outline-variant">
                    <p className="text-sm font-medium text-on-surface-variant">
                        Step {step + 1} of {stepTitles.length}: {stepTitles[step]}
                    </p>
                </div>

                <div className="flex-1 p-6 overflow-hidden relative min-h-[60vh]">
                    <AnimatePresence initial={false} custom={direction} mode="wait">
                        <motion.div
                            key={step}
                            custom={direction}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="absolute w-full px-6"
                        >
                            {step === 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                                    <FormField name="firstName" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="First Name *" id="firstName" {...field} /><FormMessage /></FormItem>)} />
                                    <FormField name="lastName" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Last Name" id="lastName" {...field} /><FormMessage /></FormItem>)} />
                                    <FormField name="email" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><GoogleInput label="Email *" id="email" type="email" {...field} /><FormMessage /></FormItem>)} />
                                    <FormField name="mobile" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Mobile *" id="mobile" type="tel" {...field} /><FormMessage /></FormItem>)} />
                                    <FormField name="birthday" control={form.control} render={({ field }) => (
                                        <FormItem className="flex flex-col pt-2"><div className="group relative"><Label className="absolute left-4 -top-2 text-xs font-medium text-muted-foreground">Birthday</Label><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn('h-14 w-full rounded-b-none rounded-t-lg border-x-0 border-t-0 border-b border-input bg-muted/30 px-4 text-base font-normal text-left', !field.value && 'text-muted-foreground')}>{field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover></div><FormMessage /></FormItem>
                                    )} />
                                    <FormField name="gender" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Gender" placeholder="Select..." items={mockGenders} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                </div>
                            )}
                            {step === 1 && (
                                <div className="space-y-6">
                                    <FormField name="country" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Country *" placeholder="Select country..." items={mockCountries} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                    <FormField name="state" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="State" id="state" {...field} /><FormMessage /></FormItem>)} />
                                    <FormField name="city" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="City" id="city" {...field} /><FormMessage /></FormItem>)} />
                                </div>
                            )}
                            {step === 2 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                                    <FormField name="highestEducation" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Highest Education" placeholder="Select..." items={mockStudyLevels} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                    <FormField name="areaOfInterest" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Area of Interest" id="areaOfInterest" {...field} /><FormMessage /></FormItem>)} />
                                    <FormField name="testscore" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Test Score (e.g., IELTS 7.0)" id="testscore" {...field} /><FormMessage /></FormItem>)} />
                                    <FormField name="destinationCountry" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Destination Country *" placeholder="Select..." items={mockCountries} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                    <FormField name="utmSource" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><GoogleSelect label="How did you hear about us? *" placeholder="Select source..." items={mockUtmSources} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                    <FormField name="comment" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><Label className="text-sm font-medium text-on-surface-variant ml-1">{submissionType === 'inquiry' ? 'How can we help you?' : 'Additional Comments'}</Label><Textarea placeholder="Add a comment..." {...field} className="bg-muted/30" /><FormMessage /></FormItem>)} />
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="p-4 border-t border-outline-variant flex justify-between items-center bg-surface-container-lowest">
                    <div>
                        {step > 0 && (<Button type="button" variant="ghost" onClick={handlePrev} className="rounded-full"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>)}
                    </div>
                    <div>
                        {step < stepTitles.length - 1 && (<Button type="button" onClick={handleNext} className="rounded-full">Next <ArrowRight className="ml-2 h-4 w-4" /></Button>)}
                        {step === stepTitles.length - 1 && (<Button type="submit" className="rounded-full font-bold" disabled={form.formState.isSubmitting} variant={submissionType === 'inquiry' ? 'secondary' : 'default'}>{submissionType === 'inquiry' ? 'Submit Inquiry' : 'Submit Application'}</Button>)}
                    </div>
                </div>
            </form>
        </Form>
    );
}