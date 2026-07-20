'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus, CheckCircle } from 'lucide-react';

import { useLeadStore } from '@/app/dashboard/leads-management/useLeadStore';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { GoogleInput } from '@/components/ui/google-input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const applySchema = z.object({
  name: z.string().min(2, 'Full name is required.'),
  email: z.string().email('Please enter a valid email address.'),
  phone: z.string().optional(),
  country: z.string().optional(),
  studyGoal: z.string().optional(),
});

export default function ApplyPage() {
  const { createLead } = useLeadStore();
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const form = useForm<z.infer<typeof applySchema>>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      country: '',
      studyGoal: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof applySchema>) => {
    try {
      await createLead(values);
      toast({
        title: 'Application Submitted',
        description: `Thank you, ${values.name}. We will be in touch shortly.`,
      });
      setIsSubmitted(true);
      form.reset();
    } catch (error) {
      console.error('Failed to submit application:', error);
      toast({
        variant: 'destructive',
        title: 'Submission Error',
        description: 'There was a problem submitting your application. Please try again.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-medium tracking-tight">
            Apply for Admission
          </CardTitle>
          <CardDescription>
            Start your journey with us by filling out the form below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isSubmitted ? (
            <div className="text-center py-12">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
              <h2 className="mt-4 text-2xl font-semibold">Thank You!</h2>
              <p className="mt-2 text-muted-foreground">
                Your application has been received. Our team will review it and
                get back to you soon.
              </p>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <GoogleInput label="Full Name" id="name" {...field} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <GoogleInput label="Email Address" id="email" type="email" {...field} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <GoogleInput label="Phone Number (Optional)" id="phone" type="tel" {...field} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <GoogleInput label="Country of Residence (Optional)" id="country" {...field} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="studyGoal"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <GoogleInput label="Study Goal (Optional)" id="studyGoal" {...field} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="pt-4">
                  <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                    <UserPlus className="mr-2 h-4 w-4" /> Submit Application
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}