'use client';

import * as React from 'react';
import { CheckCircle, Edit } from 'lucide-react';

import { PortalFormCarousel } from '@/components/forms/PortalFormCarousel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type SubmissionType = 'inquiry' | 'application';

export default function ApplyPortalPage() {
  const [submissionType, setSubmissionType] = React.useState<SubmissionType>('inquiry');
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const handleSuccess = () => {
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-muted/50 dark:bg-background flex items-center justify-center p-4 sm:p-8">
      <Card className="w-full max-w-3xl rounded-[32px] shadow-2xl overflow-hidden">
        {isSubmitted ? (
          <div className="text-center p-12 sm:p-24">
            <CheckCircle className="mx-auto h-20 w-20 text-green-500" />
            <h2 className="mt-6 text-3xl font-semibold tracking-tight">
              Submission Received!
            </h2>
            <p className="mt-4 text-muted-foreground max-w-md mx-auto">
              Thank you for reaching out. Our team will review your
              {submissionType === 'inquiry' ? ' inquiry' : ' application'} and
              will be in touch with you shortly via email.
            </p>
          </div>
        ) : (
          <>
            <CardHeader className="p-6 bg-gray-50 dark:bg-black/20">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Edit className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-xl font-medium tracking-tight">
                    Admissions Portal
                  </CardTitle>
                  <CardDescription>
                    Choose your intent and fill out the form to get started.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs
                value={submissionType}
                onValueChange={(value) => setSubmissionType(value as SubmissionType)}
                className="w-full"
              >
                <div className="p-6">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="inquiry">Inquire</TabsTrigger>
                    <TabsTrigger value="application">Apply Now</TabsTrigger>
                  </TabsList>
                </div>
                <PortalFormCarousel submissionType={submissionType} onSuccess={handleSuccess} />
              </Tabs>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}