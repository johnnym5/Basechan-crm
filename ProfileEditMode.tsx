"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Loader2, CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { type Lead } from "./src/components/layout/columns";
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

interface ProfileEditModeProps {
    lead: Lead;
    onSave: (data: EditLeadValues) => void;
    onCancel: () => void;
}

export interface ProfileEditModeRef {
    submit: () => void;
}

export const ProfileEditMode = React.forwardRef<ProfileEditModeRef, ProfileEditModeProps>(
    ({ lead, onSave, onCancel }, ref) => {
        const [isSubmitting, setIsSubmitting] = React.useState(false);
        const { destinationCountries, utmSources, studyLevels } = useSettingsStore();

        const form = useForm<EditLeadValues>({
            resolver: zodResolver(editLeadSchema),
            defaultValues: {
                firstName: lead.firstName || lead.name.split(" ")[0],
                lastName: lead.lastName || lead.name.split(" ").slice(1).join(" "),
                email: lead.email,
                mobile: lead.mobile || "",
                birthday: lead.birthday,
                gender: lead.gender || "",
                country: lead.country || "",
                state: lead.state || "",
                city: lead.city || "",
                highestEducation: lead.highestEducation || "",
                areaOfInterest: lead.areaOfInterest || "",
                testscore: lead.testscore || "",
                destinationCountry: lead.destinationCountry || "",
                source: lead.source,
                comment: lead.comment || "",
            },
        });

        const handleSubmit = form.handleSubmit(async (data) => {
            setIsSubmitting(true);
            await onSave(data);
            setIsSubmitting(false);
        });

        React.useImperativeHandle(ref, () => ({
            submit: handleSubmit,
        }));

        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="h-full"
            >
                <Form {...form}>
                    <form onSubmit={handleSubmit} className="flex flex-col h-full">
                        {/* Scrollable Form Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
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

                            <div className="space-y-6">
                                <FormField name="country" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Country *" placeholder="Select country..." items={destinationCountries} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                <FormField name="state" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="State" id="state" {...field} /><FormMessage /></FormItem>)} />
                                <FormField name="city" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="City" id="city" {...field} /><FormMessage /></FormItem>)} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                                <FormField name="highestEducation" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Highest Education" placeholder="Select..." items={studyLevels} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                <FormField name="areaOfInterest" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Area of Interest" id="areaOfInterest" {...field} /><FormMessage /></FormItem>)} />
                                <FormField name="testscore" control={form.control} render={({ field }) => (<FormItem><GoogleInput label="Test Score (e.g., IELTS 7.0)" id="testscore" {...field} /><FormMessage /></FormItem>)} />
                                <FormField name="destinationCountry" control={form.control} render={({ field }) => (<FormItem><GoogleSelect label="Destination Country *" placeholder="Select..." items={destinationCountries} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                <FormField name="source" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><GoogleSelect label="Lead Source *" placeholder="Select source..." items={utmSources} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                                <FormField name="comment" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><Label className="text-sm font-medium text-on-surface-variant ml-1">Comment</Label><Textarea placeholder="Add a comment..." {...field} className="bg-muted/30" /><FormMessage /></FormItem>)} />
                            </div>
                        </div>
                    </form>
                </Form>
            </motion.div>
        );
    }
);

ProfileEditMode.displayName = "ProfileEditMode";