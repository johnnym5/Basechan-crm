"use client";

import * as React from 'react';
import { useForm, type FieldName } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CalendarIcon, UserPlus } from 'lucide-react';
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

const nigerianStates = [
    'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
    'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo',
    'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
    'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
    'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
];

const stateCityData: Record<string, string[]> = {
    'Lagos': ['Ikeja', 'Lekki', 'Victoria Island', 'Surulere', 'Ikorodu'],
    'Abuja': ['Central Business District', 'Garki', 'Wuse', 'Maitama', 'Asokoro'],
    'Rivers': ['Port Harcourt', 'Bonny Island', 'Eleme'],
    'Oyo': ['Ibadan', 'Ogbomosho', 'Iseyin'],
    'Kano': ['Kano City', 'Fagge', 'Gwale'],
};

const countryStateData: Record<string, string[]> = {
  'Nigeria': nigerianStates,
};

const countries = Object.keys(countryStateData).map(c => ({ value: c, label: c }));

const genderOptions = [
    { value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }
];

export const createLeadSchema = z.object({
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

type CreateLeadValues = z.infer<typeof createLeadSchema>;

const stepFields: FieldName<CreateLeadValues>[][] = [
  ['firstName', 'email', 'mobile'],
  ['country'],
  ['destinationCountry', 'utmSource'],
];

const stepTitles = ['Personal & Contact Info', 'Location', 'Academic Intent & Tracking'];

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLeadCreate: (leadData: Omit<Lead, 'id' | 'assignedAgentId'>) => void;
}

export function AddLeadModal({ isOpen, onClose, onLeadCreate }: AddLeadModalProps) {
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState(1);

  const destinationCountryOptions = useSettingsStore((state) => state.destinationCountries);
  const utmSourceOptions = useSettingsStore((state) => state.utmSources);

  const form = useForm<CreateLeadValues>({
    resolver: zodResolver(createLeadSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      mobile: '+234',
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
      // birthday is a date, so undefined is fine to start
    },
  });

  const selectedCountry = form.watch('country');
  const stateOptions = selectedCountry && countryStateData[selectedCountry]
    ? countryStateData[selectedCountry].map(s => ({ value: s, label: s }))
    : [];

  const selectedState = form.watch('state');
  const cityOptions = selectedState && stateCityData[selectedState]
    ? stateCityData[selectedState].map(c => ({ value: c, label: c }))
    : [];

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
    const leadData = {
      name: `${values.firstName} ${values.lastName || ''}`.trim(),
      email: values.email,
      phone: values.mobile,
      country: values.country,
      source: values.utmSource,
      status: 'New' as const,
      // Pass along all other captured data
      ...values,
    };
    onLeadCreate(leadData);
    onClose();
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0 }),
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0 max-w-3xl bg-[#FEF7FF] dark:bg-[#141218] rounded-[28px] font-sans tracking-tight">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-[80vh]">
            <DialogHeader className="p-6 border-b">
              <DialogTitle>Create New Lead</DialogTitle>
              <DialogDescription>
                Step {step + 1} of 3: {stepTitles[step]}
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 p-6 overflow-y-auto overflow-x-hidden relative">
              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key={step}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="absolute w-full px-6 space-y-4"
                >
                  {step === 0 && (
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                      <FormField name="firstName" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="First Name *" id="firstName" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="lastName" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Last Name" id="lastName" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="email" control={form.control} render={({ field }) => (<FormItem className="col-span-2"><MaterialFilledInput label="Email *" id="email" type="email" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="mobile" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Mobile *" id="mobile" type="tel" prefix="+234" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="birthday" control={form.control} render={({ field }) => (
                        <FormItem>
                          <div className="flex flex-col gap-1">
                            <Label className="text-xs text-muted-foreground px-1">Birthday</Label>
                            <div className="group rounded-t-md border-b-2 border-input/50 focus-within:border-primary">
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button variant="outline" className={cn('h-14 w-full justify-start border-0 bg-gray-100/80 dark:bg-black/20 text-left font-normal', !field.value && 'text-muted-foreground')}>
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
                  )}
                  {step === 1 && (
                    <div className="grid grid-cols-1 gap-4">
                      <FormField name="country" control={form.control} render={({ field }) => (
                        <FormItem>
                          <MaterialFilledSelect
                            label="Country *"
                            placeholder="Select country..."
                            items={countries}
                            onValueChange={(value) => {
                              field.onChange(value);
                              form.setValue('state', '');
                              form.setValue('city', '');
                            }}
                            defaultValue={field.value}
                          /><FormMessage />
                        </FormItem>)}
                      />
                      <FormField name="state" control={form.control} render={({ field }) => (
                        <FormItem>
                          <MaterialFilledSelect
                            label="State"
                            placeholder="Select state..."
                            items={stateOptions}
                            onValueChange={(value) => {
                              field.onChange(value);
                              form.setValue('city', '');
                            }}
                            defaultValue={field.value}
                            disabled={!selectedCountry || stateOptions.length === 0}
                          /><FormMessage />
                        </FormItem>)}
                      />
                      <FormField name="city" control={form.control} render={({ field }) => (<FormItem>
                          <MaterialFilledSelect label="City" placeholder="Select city..." items={cityOptions} onValueChange={field.onChange} defaultValue={field.value} disabled={!selectedState || cityOptions.length === 0} /><FormMessage />
                        </FormItem>)} />
                    </div>
                  )}
                  {step === 2 && (
                    <div className="grid grid-cols-2 gap-4">
                      <FormField name="highestEducation" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Highest Education" placeholder="Select..." items={[]} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                      <FormField name="areaOfInterest" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Area of Interest" id="areaOfInterest" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="testscore" control={form.control} render={({ field }) => (<FormItem><MaterialFilledInput label="Test Score (e.g., IELTS 7.0)" id="testscore" {...field} /><FormMessage /></FormItem>)} />
                      <FormField name="destinationCountry" control={form.control} render={({ field }) => (<FormItem><MaterialFilledSelect label="Destination Country *" placeholder="Select..." items={destinationCountryOptions} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                      <FormField name="utmSource" control={form.control} render={({ field }) => (<FormItem className="col-span-2"><MaterialFilledSelect label="UTM Source *" placeholder="Select source..." items={utmSourceOptions} onValueChange={field.onChange} defaultValue={field.value} /><FormMessage /></FormItem>)} />
                      <FormField name="comment" control={form.control} render={({ field }) => (<FormItem className="col-span-2"><Textarea placeholder="Add a comment..." {...field} className="bg-muted/30" /><FormMessage /></FormItem>)} />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="p-6 border-t flex justify-between items-center bg-surface-container-lowest">
              <div>
                {step > 0 ? (<Button type="button" variant="ghost" onClick={handlePrev}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>) : (<Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>)}
              </div>
              <div>
                {step < 2 && (<Button type="button" onClick={handleNext} className="rounded-full">Next</Button>)}
                {step === 2 && (<Button type="submit" className="rounded-full" disabled={form.formState.isSubmitting}><UserPlus className="mr-2 h-4 w-4" /> Submit</Button>)}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
