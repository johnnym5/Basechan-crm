"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { GraduationCap, CheckCircle2, ArrowRight } from "lucide-react";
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
import { useStudents } from "@/hooks/useStudents";
import { useToast } from "@/hooks/use-toast";

const applySchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(5, "Phone is required"),
  program: z.string().min(2, "Program is required"),
  country: z.string().min(2, "Country is required"),
  intake: z.string().min(2, "Desired intake is required"),
});

export default function ApplyPage() {
  const [submitted, setSubmitted] = useState(false);
  const { addStudent } = useStudents();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof applySchema>>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      program: "",
      country: "",
      intake: "",
    },
  });

  async function onSubmit(values: z.infer<typeof applySchema>) {
    try {
      await addStudent({
        ...values,
        status: "Lead",
        tags: ["Lead Form"],
      });
      setSubmitted(true);
      toast({
        title: "Application Transmitted",
        description: "Your dossier has been received by Basechan International.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Transmission Error",
        description: "Could not submit your application. Please try again.",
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
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Dossier Received</h1>
          <p className="text-muted-foreground mb-8">
            Thank you for applying to Basechan International. An authorized counselor will review your application and contact you shortly.
          </p>
          <Button asChild className="w-full h-12 text-md font-bold uppercase tracking-wide">
            <a href="/">Return to Terminal</a>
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
        <h1 className="text-3xl font-black tracking-tighter text-slate-900">BSIHub Portal</h1>
        <p className="text-sm font-bold text-[#D4AF37] uppercase tracking-[0.2em] mt-1">International Student Admissions</p>
      </div>

      <Card className="w-full max-w-xl shadow-2xl border-none">
        <CardHeader className="border-b bg-slate-50/50 p-8">
          <CardTitle className="text-xl font-bold text-slate-900">Student Application Form</CardTitle>
          <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest mt-1">Start your global education journey today</CardDescription>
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
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest">Full Legal Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} className="h-12" />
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
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest">Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="user@example.com" {...field} className="h-12" />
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
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest">Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+234..." {...field} className="h-12" />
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
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest">Country of Residence</FormLabel>
                      <FormControl>
                        <Input placeholder="Nigeria" {...field} className="h-12" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="program"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest">Interested Program</FormLabel>
                      <FormControl>
                        <Input placeholder="MSc Data Science" {...field} className="h-12" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="intake"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest">Target Intake</FormLabel>
                      <FormControl>
                        <Input placeholder="Sept 2025" {...field} className="h-12" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" className="w-full h-14 text-md font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all">
                Submit Dossier
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <p className="mt-8 text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
        Basechan International Agency Terminal v1.0
      </p>
    </div>
  );
}
