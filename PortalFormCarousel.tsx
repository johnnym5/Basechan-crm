'use client';

import * as React from 'react';
import { useForm, type FieldName } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CalendarIcon, UserPlus } from 'lucide-react';
import { format } from 'date-fns';

import { useLeadStore } from '@/stores/useLeadStore';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { GoogleInput } from '@/components/ui/google-input';
import { GoogleSelect } from '@/components/ui/google-select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

/**
 * 1. Zod Schema for the Portal Form
 */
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

const stepFields: FieldName<PortalFormValues>[][] = [
  ['firstName', 'email', 'mobile'], // Step 1 required fields
  ['country'], // Step 2 required fields
  ['destinationCountry', 'utmSource'], // Step 3 required fields
];

const stepTitles = ['Personal Details', 'Location Information', 'Academic & Study Intent'];

const destinationCountryOptions = [
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
];

const utmSourceOptions = [
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'email', label: 'Email' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'referral', label: 'Referral' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'twitter', label: 'Twitter' },
];

interface PortalFormCarouselProps {
  submissionType: 'inquiry' | 'application';
  onSuccess: () => void;
}

export function PortalFormCarousel({ submissionType, onSuccess }: PortalFormCarouselProps) {
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState(1);

  const { createLead } = useLeadStore();
  const { toast } = useToast();

  const form = useForm<PortalFormValues>({
    resolver: zodResolver(portalFormSchema),
    defaultValues: {
      submissionType,
      firstName: '',
      lastName: '',
      email: '',
      mobile: '+234',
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
    const leadData = {
      name: `${values.firstName} ${values.lastName || ''}`.trim(),
      email: values.email,
      phone: values.mobile,
      country: values.country,
      studyGoal: values.areaOfInterest,
    };
    await createLead(leadData);
    toast({
      title: `✅ ${submissionType === 'inquiry' ? 'Inquiry' : 'Application'} Submitted`,
      description: `Thank you, ${leadData.name}. We will be in touch shortly.`,
    });
    onSuccess();
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0 }),
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full">
        <div className="p-6 border-b">
          <p className="text-sm font-medium text-muted-foreground">
            Step {step + 1} of 3: {stepTitles[step]}
          </p>
        </div>

        <div className="flex-1 p-6 overflow-y-auto relative">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="space-y-4"
            >
              {step === 0 && (
                <div className="grid grid-cols-2 gap-4">
                  <FormField name="firstName" control={form.control} render={({ field }) => (
                    <FormItem><GoogleInput label="First Name *" id="firstName" {...field} /><FormMessage /></FormItem>
                  )} />
                  <FormField name="lastName" control={form.control} render={({ field }) => (
                    <FormItem><GoogleInput label="Last Name" id="lastName" {...field} /><FormMessage /></FormItem>
                  )} />
                  <FormField name="email" control={form.control} render={({ field }) => (
                    <FormItem className="col-span-2"><GoogleInput label="Email *" id="email" type="email" {...field} /><FormMessage /></FormItem>
                  )} />
                  <FormField name="mobile" control={form.control} render={({ field }) => (
                    <FormItem><GoogleInput label="Mobile *" id="mobile" type="tel" {...field} /><FormMessage /></FormItem>
                  )} />
                  <FormField name="birthday" control={form.control} render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <div className="group relative w-full">
                        <label className="absolute left-4 top-2 text-xs font-medium text-muted-foreground">Birthday</label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button variant="outline" className={cn('h-14 w-full rounded-b-none rounded-t-md border-0 border-b border-gray-300 bg-gray-100/50 pt-6 text-base text-left font-normal dark:border-gray-700 dark:bg-gray-800/50', !field.value && 'text-muted-foreground')}>
                                {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="gender" control={form.control} render={({ field }) => (
                    <FormItem>
                      <GoogleSelect label="Gender" placeholder="Select..." items={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} onValueChange={field.onChange} defaultValue={field.value} />
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              )}
              {step === 1 && (
                <div className="grid grid-cols-1 gap-4">
                  <FormField name="country" control={form.control} render={({ field }) => (
                    <FormItem>
                      <GoogleSelect label="Country *" placeholder="Select country..." items={[{ value: 'nigeria', label: 'Nigeria' }, { value: 'ghana', label: 'Ghana' }]} onValueChange={field.onChange} defaultValue={field.value} />
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="state" control={form.control} render={({ field }) => (
                    <FormItem><GoogleInput label="State" id="state" {...field} /><FormMessage /></FormItem>
                  )} />
                  <FormField name="city" control={form.control} render={({ field }) => (
                    <FormItem><GoogleInput label="City" id="city" {...field} /><FormMessage /></FormItem>
                  )} />
                </div>
              )}
              {step === 2 && (
                <div className="grid grid-cols-2 gap-4">
                  <FormField name="highestEducation" control={form.control} render={({ field }) => (
                    <FormItem>
                      <GoogleSelect label="Highest Education" placeholder="Select..." items={[{ value: 'bachelors', label: 'Bachelors' }, { value: 'masters', label: 'Masters' }]} onValueChange={field.onChange} defaultValue={field.value} />
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="areaOfInterest" control={form.control} render={({ field }) => (
                    <FormItem><GoogleInput label="Area of Interest" id="areaOfInterest" {...field} /><FormMessage /></FormItem>
                  )} />
                  <FormField name="testscore" control={form.control} render={({ field }) => (
                    <FormItem><GoogleInput label="Test Score (e.g., IELTS 7.0)" id="testscore" {...field} /><FormMessage /></FormItem>
                  )} />
                  <FormField name="destinationCountry" control={form.control} render={({ field }) => (
                    <FormItem>
                      <GoogleSelect label="Destination Country *" placeholder="Select..." items={destinationCountryOptions} onValueChange={field.onChange} defaultValue={field.value} />
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="utmSource" control={form.control} render={({ field }) => (
                    <FormItem className="col-span-2">
                      <GoogleSelect label="UTM Source *" placeholder="How did you hear about us?" items={utmSourceOptions} onValueChange={field.onChange} defaultValue={field.value} />
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="comment" control={form.control} render={({ field }) => (
                    <FormItem className="col-span-2">
                      <label className="text-sm font-medium text-muted-foreground ml-1">
                        {submissionType === 'inquiry' ? 'How can we help you?' : 'Additional Comments'}
                      </label>
                      <Textarea placeholder="Add a comment..." {...field} />
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="p-6 border-t flex justify-between items-center bg-gray-50 dark:bg-black/20">
          <div>
            {step > 0 && (
              <Button type="button" variant="ghost" onClick={handlePrev} className="rounded-full">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
            )}
          </div>
          <div>
            {step < 2 && (
              <Button type="button" onClick={handleNext} className="rounded-full">
                Next
              </Button>
            )}
            {step === 2 && (
              <Button
                type="submit"
                className="rounded-full"
                disabled={form.formState.isSubmitting}
                variant={submissionType === 'inquiry' ? 'secondary' : 'default'}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                {submissionType === 'inquiry' ? 'Submit Inquiry' : 'Submit Application'}
              </Button>
            )}
          </div>
        </div>
      </form>
    </Form>
  );
}