"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { GraduationCap, CheckCircle2, ArrowRight, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useLeads } from "@/hooks/useLeads";
import { useToast } from "@/hooks/use-toast";

const applySchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(5, "Phone is required"),
  studyGoal: z.string().min(2, "Program interest is required"),
  country: z.string().min(2, "Country is required"),
});

/**
 * Public Lead Ingestion Form
 * Optimized for Social Media sharing. Automatically populates the Incoming Leads tab.
 */
export default function ApplyPage() {
  const [submitted, setSubmitted] = useState(false);
  const { addLead } = useLeads();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof applySchema>>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      studyGoal: "",
      country: "",
    },
  });

  async function onSubmit(values: z.infer<typeof applySchema>) {
    try {
      await addLead({
        ...values,
        stage: "New",
        source: "Social Media Portal",
      });
      setSubmitted(true);
      toast({
        title: "Expression of Interest Transmitted",
        description: "Your details have been received by Basechan International.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Transmission Error",
        description: "Could not submit your details. Please try again.",
      });
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] p-4">
        <Card className="max-w-md w-full text-center p-8 border-none shadow-xl">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Request Received</h1>
          <p className="text-muted-foreground mb-8">
            Thank you for your interest in Basechan International. An authorized counselor will review your profile and contact you shortly to begin your journey.
          </p>
          <Button asChild className="w-full h-12 text-md font-bold uppercase tracking-wide">
            <a href="/">Return to Home</a>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-4">
      <div className="mb-10 text-center">
        <div className="mx-auto w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-4 transform -rotate-3">
          <GraduationCap className="text-white w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Start Your Journey</h1>
        <p className="text-sm font-bold text-[#D4AF37] uppercase tracking-[0.2em] mt-1">Basechan International Admissions</p>
      </div>

      <Card className="w-full max-w-xl shadow-2xl border-none">
        <CardHeader className="border-b bg-slate-50/50 p-8">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-bold text-slate-900 uppercase">Interest Form</CardTitle>
              <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest mt-1">Start your global education path today</CardDescription>
            </div>
            <Share2 className="w-5 h-5 text-slate-300" />
          </div>
        </CardHeader>
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Legal Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} className="h-12 bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="user@example.com" {...field} className="h-12 bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+234..." {...field} className="h-12 bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current Country</FormLabel>
                      <FormControl>
                        <Input placeholder="Nigeria" {...field} className="h-12 bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="studyGoal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Intended Course / Goal</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. MSc Data Science in UK" {...field} className="h-12 bg-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-14 text-md font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all">
                Submit Interest
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <p className="mt-8 text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
        Authorized Global Admissions Terminal v1.0
      </p>
    </div>
  );
}