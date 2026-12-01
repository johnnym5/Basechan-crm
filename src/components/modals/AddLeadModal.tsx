"use client";

import * as React from 'react';
import { useForm, type FieldName } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CalendarIcon, UserPlus, ChevronRight, UserRound, MapPin, GraduationCap, Tags } from 'lucide-react';
import { format } from 'date-fns';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { MaterialFilledInput } from '@/components/ui/MaterialFilledInput';
import { MaterialFilledSelect } from '@/components/ui/MaterialFilledSelect';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Lead } from '@/app/dashboard/leads-management/columns';
import { Label } from '@/components/ui/label';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useToast } from '@/hooks/use-toast';

const countries = ['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Cameroon', 'Other'].map(c => ({ value: c, label: c }));

const genderOptions = [
    { value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }
];
const educationOptions = [
  'Secondary School', 'Diploma / HND', "Bachelor's Degree", 'Postgraduate Diploma', "Master's Degree", 'PhD / Doctorate', 'Other',
].map((value) => ({ value, label: value }));
const intakeOptions = ['January', 'May', 'September', 'January / February', 'May / June', 'September / October', 'Flexible', 'Not sure yet'].map((value) => ({ value, label: value }));
const fundingOptions = ['Self-funded', 'Family-sponsored', 'Scholarship', 'Education loan', 'Not sure yet'].map((value) => ({ value, label: value }));
const businessOptions = [{ value: 'B2C', label: 'B2C · Direct student' }, { value: 'B2B', label: 'B2B · Partner referral' }];

export const createLeadSchema = z.object({
  // Step 1
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().optional(),
  email: z.string().email('A valid email is required'),
  mobile: z.string().min(10, 'A valid mobile number is required'),
  birthday: z.date().optional(),
  gender: z.string().optional(),
  alternateEmail: z.string().optional(),
  alternateMobile: z.string().optional(),

  // Step 2
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  address: z.string().optional(),

  // Step 3
  highestEducation: z.string().optional(),
  studyLevel: z.string().optional(),
  areaOfInterest: z.string().optional(),
  workExperience: z.string().optional(),
  preferredIntake: z.string().optional(),
  preferredIntakeYear: z.string().optional(),
  fundingSource: z.string().optional(),
  testType: z.string().optional(),
  testscore: z.string().optional(),
  destinationCountry: z.string().optional(),
  businessType: z.enum(['B2C', 'B2B']),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  branch: z.string().optional(),
  assignedAgentId: z.string().optional(),
  tagsText: z.string().optional(),
  isHot: z.boolean(),
  comment: z.string().optional(),
});

type CreateLeadValues = z.infer<typeof createLeadSchema>;

const stepFields: FieldName<CreateLeadValues>[][] = [
  ['firstName', 'email', 'mobile'],
  ['country', 'state', 'city', 'address'],
  ['highestEducation', 'studyLevel', 'areaOfInterest', 'workExperience', 'preferredIntake', 'preferredIntakeYear', 'fundingSource', 'testType', 'testscore', 'destinationCountry'],
  ['businessType', 'utmSource', 'utmMedium', 'utmCampaign', 'branch', 'assignedAgentId', 'tagsText', 'isHot', 'comment'],
];

const stepTitles = ['Personal & contact', 'Location', 'Study preferences', 'Source & assignment'];
const stepIcons = [UserRound, MapPin, GraduationCap, Tags];

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLeadCreate: (leadData: Omit<Lead, 'id' | 'assignedAgentId'>) => void | Promise<void>;
}

export function AddLeadModal({ isOpen, onClose, onLeadCreate }: AddLeadModalProps) {
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const { toast } = useToast();

  const destinationCountryOptions = useSettingsStore((state) => state.destinationCountries);
  const utmSourceOptions = useSettingsStore((state) => state.utmSources);
  const studyLevelOptions = useSettingsStore((state) => state.studyLevels);

  const form = useForm<CreateLeadValues>({
    resolver: zodResolver(createLeadSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      mobile: '+234',
      gender: '',
      alternateEmail: '',
      alternateMobile: '',
      country: '',
      state: '',
      city: '',
      address: '',
      highestEducation: '',
      studyLevel: '',
      areaOfInterest: '',
      workExperience: '',
      preferredIntake: '',
      preferredIntakeYear: '',
      fundingSource: '',
      testType: '',
      testscore: '',
      destinationCountry: '',
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      branch: '',
      assignedAgentId: '',
      tagsText: '',
      businessType: 'B2C',
      isHot: false,
      comment: '',
      // birthday is a date, so undefined is fine to start
    },
  });

  const isHot = form.watch('isHot');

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

  const onSubmit = async (values: CreateLeadValues) => {
    const { tagsText, ...persistedValues } = values;
    const leadData = {
      ...persistedValues,
      name: `${values.firstName} ${values.lastName || ''}`.trim(),
      email: values.email,
      phone: values.mobile,
      country: values.country,
      source: values.utmSource || 'Direct',
      tags: tagsText?.split(',').map((tag) => tag.trim()).filter(Boolean) || [],
      comments: values.comment || '',
      status: 'New' as const,
    };
    try {
      await onLeadCreate(leadData as Omit<Lead, 'id' | 'assignedAgentId'>);
      onClose();
    } catch {
      toast({ variant: 'destructive', title: 'Lead not saved', description: 'The lead could not be saved to this device.' });
    }
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0 }),
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[min(850px,92dvh)] w-[calc(100vw-1rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white p-0 font-sans sm:rounded-3xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
            <DialogHeader className="border-b border-slate-200 px-5 pb-4 pt-6 text-left sm:px-8">
              <DialogTitle className="text-xl font-semibold text-slate-900">Create Lead</DialogTitle>
              <DialogDescription className="text-sm text-slate-500">Add the enquiry now and fill in study details as you learn more.</DialogDescription>
              <div className="mt-5 grid grid-cols-4 gap-2" aria-label={`Step ${step + 1} of ${stepTitles.length}`}>
                {stepTitles.map((title, index) => {
                  const Icon = stepIcons[index];
                  return <button type="button" key={title} onClick={() => index < step ? setStep(index) : index === step + 1 ? handleNext() : undefined} className="min-w-0 text-left" aria-current={step === index ? 'step' : undefined}>
                    <span className={cn('mb-2 flex h-1.5 rounded-full', index <= step ? 'bg-blue-600' : 'bg-slate-200')} />
                    <span className={cn('flex items-center gap-1.5 text-[11px] font-medium sm:text-xs', index === step ? 'text-blue-700' : 'text-slate-500')}><Icon className="size-3.5 shrink-0" /><span className="hidden truncate sm:inline">{title}</span><span className="sm:hidden">{index + 1}</span></span>
                  </button>;
                })}
              </div>
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-6 sm:px-8">
              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key={step}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="w-full space-y-5"
                >
                  {step === 0 && (
                    <div className="space-y-4">
                      <div><h3 className="text-sm font-semibold text-slate-900">Personal & contact information</h3><p className="mt-1 text-xs text-slate-500">Name and one reliable way to reach the student.</p></div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField name="firstName" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="First name *" id="firstName" autoComplete="given-name" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="lastName" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Last name" id="lastName" autoComplete="family-name" {...field} /></FormItem>)} />
                      <FormField name="email" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Email address *" id="email" type="email" autoComplete="email" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="mobile" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Mobile number *" id="mobile" type="tel" autoComplete="tel" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="alternateEmail" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Alternate email" id="alternateEmail" type="email" {...field} /></FormItem>)} />
                      <FormField name="alternateMobile" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Alternate mobile" id="alternateMobile" type="tel" {...field} /></FormItem>)} />
                      <FormField name="birthday" control={form.control} render={({ field }) => (
                        <FormItem>
                          <div className="flex flex-col gap-1">
                            <Label className="text-xs text-muted-foreground px-1">Birthday</Label>
                            <div className="group rounded-t-md border-b-2 border-input/50 focus-within:border-primary">
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button type="button" variant="outline" className={cn('h-14 w-full justify-start border-0 bg-slate-100 text-left font-normal', !field.value && 'text-muted-foreground')}>
                                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent>
                              </Popover>
                            </div>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField name="gender" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Gender" placeholder="Select..." items={genderOptions} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                      </div>
                    </div>
                  )}
                  {step === 1 && (
                    <div className="space-y-4">
                      <div><h3 className="text-sm font-semibold text-slate-900">Location</h3><p className="mt-1 text-xs text-slate-500">Where the student currently lives.</p></div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField name="country" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Country of residence" placeholder="Select country" items={countries} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                        <FormField name="state" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="State / province" id="state" {...field} /></FormItem>)} />
                        <FormField name="city" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="City" id="city" {...field} /></FormItem>)} />
                        <FormField name="address" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Street / address" id="address" {...field} /></FormItem>)} />
                      </div>
                    </div>
                  )}
                  {step === 2 && (
                    <div className="space-y-4">
                      <div><h3 className="text-sm font-semibold text-slate-900">Academic intent</h3><p className="mt-1 text-xs text-slate-500">All fields are optional. These can be completed during counselling.</p></div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField name="highestEducation" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Highest education" placeholder="Select education" items={educationOptions} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                        <FormField name="studyLevel" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Intended study level" placeholder="Select study level" items={studyLevelOptions} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                        <FormField name="areaOfInterest" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Subject / area of interest" id="areaOfInterest" {...field} /></FormItem>)} />
                        <FormField name="destinationCountry" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Destination country" placeholder="Select destination" items={destinationCountryOptions} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                        <FormField name="preferredIntake" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Preferred intake" placeholder="Select intake" items={intakeOptions} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                        <FormField name="preferredIntakeYear" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Intake year" id="preferredIntakeYear" placeholder="e.g. 2027" inputMode="numeric" {...field} /></FormItem>)} />
                        <FormField name="testType" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="English test" id="testType" placeholder="IELTS, TOEFL, PTE..." {...field} /></FormItem>)} />
                        <FormField name="testscore" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Test score" id="testscore" placeholder="e.g. 7.0" {...field} /></FormItem>)} />
                        <FormField name="workExperience" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Work experience" id="workExperience" placeholder="e.g. 3 years" {...field} /></FormItem>)} />
                        <FormField name="fundingSource" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Funding plan" placeholder="Select funding plan" items={fundingOptions} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                      </div>
                    </div>
                  )}
                  {step === 3 && (
                    <div className="space-y-5">
                      <div><h3 className="text-sm font-semibold text-slate-900">Lead source & assignment</h3><p className="mt-1 text-xs text-slate-500">Track how the enquiry arrived and who should follow up.</p></div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField name="businessType" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Business relationship" placeholder="Select type" items={businessOptions} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                        <FormField name="utmSource" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Lead source" placeholder="Select or leave as Direct" items={utmSourceOptions} onValueChange={field.onChange} defaultValue={field.value} /></FormItem>)} />
                        <FormField name="utmMedium" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Lead medium" id="utmMedium" placeholder="e.g. WhatsApp, web form" {...field} /></FormItem>)} />
                        <FormField name="utmCampaign" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Campaign" id="utmCampaign" {...field} /></FormItem>)} />
                        <FormField name="branch" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Branch" id="branch" {...field} /></FormItem>)} />
                        <FormField name="assignedAgentId" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Assigned staff ID / name" id="assignedAgentId" {...field} /></FormItem>)} />
                        <FormField name="tagsText" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><MaterialFilledInput label="Tags (comma-separated)" id="tagsText" placeholder="e.g. urgent, scholarship enquiry" {...field} /></FormItem>)} />
                        <FormField name="comment" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><Label htmlFor="lead-comment" className="px-1 text-xs text-slate-500">Initial note</Label><Textarea id="lead-comment" placeholder="Context from the first conversation..." {...field} className="min-h-24 resize-y rounded-t-md border-0 border-b-2 border-slate-300 bg-slate-100 focus-visible:ring-0" /></FormItem>)} />
                        <FormField name="isHot" control={form.control} render={({ field }) => (<FormItem className="sm:col-span-2"><button type="button" role="switch" aria-checked={field.value} onClick={() => field.onChange(!field.value)} className="flex min-h-14 w-full items-center justify-between rounded-lg bg-slate-50 px-4 text-left"><span><span className="block text-sm font-medium text-slate-800">Mark as hot lead</span><span className="text-xs text-slate-500">Prioritize this enquiry for follow-up</span></span><span className={cn('relative h-6 w-11 rounded-full transition-colors', isHot ? 'bg-blue-600' : 'bg-slate-300')}><span className={cn('absolute top-1 size-4 rounded-full bg-white transition-transform', isHot ? 'translate-x-6' : 'translate-x-1')} /></span></button></FormItem>)} />
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-white px-5 py-4 sm:px-8">
              <div>
                {step > 0 ? (<Button type="button" variant="ghost" onClick={handlePrev}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>) : (<Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>)}
              </div>
              <div>
                {step < stepTitles.length - 1 && (<Button type="button" onClick={handleNext} className="h-10 rounded-md bg-blue-600 px-5 text-white hover:bg-blue-700">Continue<ChevronRight className="ml-1.5 size-4" /></Button>)}
                {step === stepTitles.length - 1 && (<Button type="submit" className="h-10 rounded-md bg-blue-600 px-5 text-white hover:bg-blue-700" disabled={form.formState.isSubmitting}><UserPlus className="mr-2 h-4 w-4" />{form.formState.isSubmitting ? 'Saving...' : 'Create lead'}</Button>)}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
