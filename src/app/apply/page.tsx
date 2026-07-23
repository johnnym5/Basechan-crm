'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Loader2,
  MessageSquare,
  Sparkles,
  GraduationCap,
  Send,
} from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { GoogleInput } from '@/components/ui/google-input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// Types & Schemas
// ─────────────────────────────────────────────────────────────────────────────
type Step = 'welcome' | 'choice' | 'inquiry' | 'apply' | 'success';

const inquirySchema = z.object({
  name: z.string().min(2, 'Your name is required.'),
  email: z.string().email('A valid email address is required.'),
  phone: z.string().optional(),
  message: z.string().min(10, 'Please tell us a bit more (at least 10 characters).'),
});

const applySchema = z.object({
  name: z.string().min(2, 'Your name is required.'),
  email: z.string().email('A valid email address is required.'),
  phone: z.string().optional(),
  country: z.string().min(1, 'Please select a destination country.'),
  education: z.string().min(1, 'Please select your highest education level.'),
  goal: z.string().min(5, 'Please describe your study goal.'),
});

type InquiryValues = z.infer<typeof inquirySchema>;
type ApplyValues = z.infer<typeof applySchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Framer Motion Variants
// ─────────────────────────────────────────────────────────────────────────────
const pageVariants: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.99 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -16, scale: 0.99, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } },
};

const imageInquiryVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, transition: { duration: 0.3 } },
};

const imageApplyVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, transition: { duration: 0.3 } },
};

const formPanelVariants: Variants = {
  initial: { opacity: 0, x: 32 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, x: -16, transition: { duration: 0.25 } },
};

const formPanelRightVariants: Variants = {
  initial: { opacity: 0, x: -32 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, x: 16, transition: { duration: 0.25 } },
};

// ─────────────────────────────────────────────────────────────────────────────
// Reusable Filled Textarea
// ─────────────────────────────────────────────────────────────────────────────
const FilledTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }
>(({ label, className, ...props }, ref) => {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="text-xs text-muted-foreground px-1 font-medium">
        {label}
      </label>
      <div className="group bg-gray-100/80 dark:bg-black/20 rounded-t-md border-b-2 border-input/50 focus-within:border-primary transition-colors">
        <textarea
          id={id}
          ref={ref}
          rows={4}
          className={cn(
            'w-full bg-transparent px-4 py-3 text-sm resize-none outline-none placeholder:text-muted-foreground/50',
            className
          )}
          {...props}
        />
      </div>
    </div>
  );
});
FilledTextarea.displayName = 'FilledTextarea';

// ─────────────────────────────────────────────────────────────────────────────
// Reusable Filled Select
// ─────────────────────────────────────────────────────────────────────────────
function FilledSelect({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="text-xs text-muted-foreground px-1 font-medium">
        {label}
      </label>
      <div className="relative group bg-gray-100/80 dark:bg-black/20 rounded-t-md border-b-2 border-input/50 focus-within:border-primary transition-colors">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-12 bg-transparent appearance-none px-4 text-sm outline-none cursor-pointer"
        >
          <option value="" disabled hidden>Select…</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
      {error && <p className="text-xs text-destructive px-1">{error}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const HERO_IMAGE = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1200';
const CHOICE_IMAGE = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1400';

const COUNTRIES = [
  'United Kingdom', 'Canada', 'United States', 'Australia',
  'Germany', 'Ireland', 'Netherlands', 'France', 'Cyprus',
].map((c) => ({ value: c, label: c }));

const EDUCATION_LEVELS = [
  'Secondary School / O-Level', 'A-Level / WAEC / NECO',
  "Bachelor's Degree", "Master's Degree", 'PhD / Doctorate', 'Other',
].map((e) => ({ value: e, label: e }));

// ─────────────────────────────────────────────────────────────────────────────
// Main Page Component
// ─────────────────────────────────────────────────────────────────────────────
export default function ApplyPage() {
  const [step, setStep] = React.useState<Step>('welcome');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [leadId, setLeadId] = React.useState('');

  const inquiryForm = useForm<InquiryValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { name: '', email: '', phone: '', message: '' },
  });

  const applyForm = useForm<ApplyValues>({
    resolver: zodResolver(applySchema),
    defaultValues: { name: '', email: '', phone: '', country: '', education: '', goal: '' },
  });

  async function handleSubmit() {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1500));
    const id = `LEAD-${Math.floor(Math.random() * 90000) + 10000}`;
    setLeadId(id);
    setIsSubmitting(false);
    setStep('success');
  }

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-background font-sans">
      <AnimatePresence mode="wait">

        {/* ══════════════════════════════════════════════════════════════════
            STEP: WELCOME
        ══════════════════════════════════════════════════════════════════ */}
        {step === 'welcome' && (
          <motion.div
            key="welcome"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col-reverse lg:flex-row min-h-screen"
          >
            {/* Left — Text */}
            <div className="flex flex-col justify-center px-8 py-16 lg:px-20 lg:py-0 lg:w-[52%] z-10 bg-background">
              {/* Logo */}
              <div className="flex items-center gap-2.5 mb-14">
                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="font-black text-lg tracking-tight text-foreground">Basechan CRM</span>
              </div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
                className="text-5xl lg:text-[3.75rem] font-black leading-[1.08] tracking-tight text-foreground"
              >
                Your Journey
                <br />
                <span className="text-primary">Starts Here.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.27, duration: 0.55 } }}
                className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-md"
              >
                We've helped thousands of students unlock life-changing international
                education opportunities. Ask us anything, or dive straight into your
                application — we're with you every step of the way.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.38, duration: 0.5 } }}
                className="mt-10 flex items-center gap-4"
              >
                <Button
                  size="lg"
                  className="rounded-full px-8 h-14 text-base font-black tracking-wide shadow-xl shadow-primary/25 bg-primary text-white hover:bg-primary/90 transition-all hover:scale-[1.03] active:scale-[0.98]"
                  onClick={() => setStep('choice')}
                >
                  Get Started
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <span className="text-sm text-muted-foreground">Free & no commitment</span>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.55, duration: 0.5 } }}
                className="mt-14 flex items-center gap-6"
              >
                {[['10K+', 'Students placed'], ['50+', 'Partner universities'], ['98%', 'Visa success rate']].map(
                  ([num, label]) => (
                    <div key={label} className="flex flex-col">
                      <span className="text-2xl font-black text-foreground">{num}</span>
                      <span className="text-xs text-muted-foreground font-medium">{label}</span>
                    </div>
                  )
                )}
              </motion.div>
            </div>

            {/* Right — Image */}
            <motion.div
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
              className="relative lg:w-[48%] h-72 lg:h-auto"
            >
              {/* Gradient overlay on left edge */}
              <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
              <img
                src={HERO_IMAGE}
                alt="Students celebrating academic success"
                className="w-full h-full object-cover lg:rounded-l-[3rem]"
              />
            </motion.div>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP: CHOICE
        ══════════════════════════════════════════════════════════════════ */}
        {step === 'choice' && (
          <motion.div
            key="choice"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative flex min-h-screen"
          >
            {/* Background image fills full screen */}
            <img
              src={CHOICE_IMAGE}
              alt="Choose your path"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Back button */}
            <button
              onClick={() => setStep('welcome')}
              className="absolute top-6 left-6 z-30 flex items-center gap-1.5 text-white/80 hover:text-white text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {/* Left half — Inquiry */}
            <motion.div
              className="relative flex flex-col items-center justify-center w-1/2 cursor-pointer group"
              style={{ originX: 0 }}
              whileHover={{ scaleX: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={() => setStep('inquiry')}
            >
              {/* Dark overlay */}
              <div className="absolute inset-0 bg-black/55 group-hover:bg-black/45 transition-colors duration-300" />
              <div className="relative z-10 flex flex-col items-center text-center gap-6 px-10">
                <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/20">
                  <MessageSquare className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-white/60 text-sm font-semibold uppercase tracking-widest mb-2">I have a question</p>
                  <h2 className="text-white text-3xl lg:text-4xl font-black leading-tight">
                    Make an<br />Inquiry
                  </h2>
                  <p className="mt-3 text-white/70 text-sm max-w-xs leading-relaxed">
                    Not sure where to start? Let one of our expert counselors guide you.
                  </p>
                </div>
                <div className="mt-2 flex items-center gap-2 bg-white/15 backdrop-blur-sm hover:bg-white/25 transition-colors border border-white/20 rounded-full px-6 py-3 text-white font-bold text-sm">
                  Make an Inquiry
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </motion.div>

            {/* Vertical divider */}
            <div className="absolute top-0 left-1/2 -translate-x-px h-full w-px bg-white/20 z-20" />

            {/* Right half — Apply */}
            <motion.div
              className="relative flex flex-col items-center justify-center w-1/2 cursor-pointer group"
              style={{ originX: 1 }}
              whileHover={{ scaleX: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={() => setStep('apply')}
            >
              {/* Primary color overlay */}
              <div className="absolute inset-0 bg-primary/60 group-hover:bg-primary/70 transition-colors duration-300" />
              <div className="relative z-10 flex flex-col items-center text-center gap-6 px-10">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/30">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-white/80 text-sm font-semibold uppercase tracking-widest mb-2">I'm ready</p>
                  <h2 className="text-white text-3xl lg:text-4xl font-black leading-tight">
                    Start my<br />Application
                  </h2>
                  <p className="mt-3 text-white/80 text-sm max-w-xs leading-relaxed">
                    Ready to take the leap? Begin your application in minutes.
                  </p>
                </div>
                <div className="mt-2 flex items-center gap-2 bg-white text-primary rounded-full px-6 py-3 font-black text-sm hover:bg-white/90 transition-colors shadow-lg">
                  Start Application
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP: INQUIRY FORM
        ══════════════════════════════════════════════════════════════════ */}
        {step === 'inquiry' && (
          <motion.div
            key="inquiry"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex min-h-screen"
          >
            {/* Left 60% — Form */}
            <motion.div
              variants={formPanelVariants}
              initial="initial"
              animate="animate"
              className="flex flex-col justify-center w-full lg:w-[60%] px-8 py-16 lg:px-16 bg-background overflow-y-auto"
            >
              {/* Nav */}
              <button
                onClick={() => setStep('choice')}
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-sm font-semibold mb-10 transition-colors w-fit"
              >
                <ArrowLeft className="w-4 h-4" /> Back to choices
              </button>

              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-primary">General Inquiry</span>
                </div>
                <h2 className="text-4xl font-black tracking-tight text-foreground leading-tight">
                  How can we<br />help you?
                </h2>
                <p className="mt-3 text-muted-foreground text-base leading-relaxed max-w-md">
                  Fill in your details and tell us what's on your mind. A counselor will respond within 24 hours.
                </p>
              </div>

              {/* Form */}
              <Form {...inquiryForm}>
                <form onSubmit={inquiryForm.handleSubmit(handleSubmit)} className="space-y-5 max-w-lg">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <FormField
                      control={inquiryForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <GoogleInput label="Full Name *" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={inquiryForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <GoogleInput label="Email Address *" type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={inquiryForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <GoogleInput label="Phone Number (optional)" type="tel" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={inquiryForm.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <FilledTextarea
                            label="How can we help you? *"
                            placeholder="Tell us about your question or what you're looking for…"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="pt-2">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting}
                      className="w-full h-14 rounded-2xl font-black text-base bg-primary text-white shadow-xl shadow-primary/25 hover:bg-primary/90 hover:scale-[1.01] active:scale-[0.99] transition-all"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                          Sending…
                        </>
                      ) : (
                        <>
                          <Send className="mr-2 w-4 h-4" />
                          Send Inquiry
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </motion.div>

            {/* Right 40% — Image panel */}
            <motion.div
              variants={imageInquiryVariants}
              initial="initial"
              animate="animate"
              className="hidden lg:block relative lg:w-[40%] overflow-hidden"
            >
              <img
                src={CHOICE_IMAGE}
                alt="Counselor ready to help"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background/40 to-transparent" />
              {/* Floating card overlay */}
              <div className="absolute bottom-10 left-6 right-6 bg-black/50 backdrop-blur-md rounded-2xl p-5 ring-1 ring-white/10">
                <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">Average response time</p>
                <p className="text-white text-2xl font-black">Under 2 hours</p>
                <p className="text-white/70 text-sm mt-1">During business hours, Mon–Fri</p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP: FULL APPLICATION FORM
        ══════════════════════════════════════════════════════════════════ */}
        {step === 'apply' && (
          <motion.div
            key="apply"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-row-reverse min-h-screen"
          >
            {/* Right 60% — Form */}
            <motion.div
              variants={formPanelRightVariants}
              initial="initial"
              animate="animate"
              className="flex flex-col justify-center w-full lg:w-[60%] px-8 py-16 lg:px-16 bg-background overflow-y-auto"
            >
              {/* Nav */}
              <button
                onClick={() => setStep('choice')}
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-sm font-semibold mb-10 transition-colors w-fit"
              >
                <ArrowLeft className="w-4 h-4" /> Back to choices
              </button>

              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-primary">New Application</span>
                </div>
                <h2 className="text-4xl font-black tracking-tight text-foreground leading-tight">
                  Let's build your<br />student profile.
                </h2>
                <p className="mt-3 text-muted-foreground text-base leading-relaxed max-w-md">
                  Takes about 2 minutes. Your information helps us match you with the best programs and universities.
                </p>
              </div>

              {/* Form */}
              <Form {...applyForm}>
                <form onSubmit={applyForm.handleSubmit(handleSubmit)} className="space-y-5 max-w-lg">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <FormField
                      control={applyForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <GoogleInput label="Full Name *" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={applyForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <GoogleInput label="Email Address *" type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={applyForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <GoogleInput label="Phone Number (optional)" type="tel" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={applyForm.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FilledSelect
                          label="Destination Country *"
                          options={COUNTRIES}
                          value={field.value}
                          onChange={field.onChange}
                          error={applyForm.formState.errors.country?.message}
                        />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={applyForm.control}
                    name="education"
                    render={({ field }) => (
                      <FormItem>
                        <FilledSelect
                          label="Highest Education Level *"
                          options={EDUCATION_LEVELS}
                          value={field.value}
                          onChange={field.onChange}
                          error={applyForm.formState.errors.education?.message}
                        />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={applyForm.control}
                    name="goal"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <FilledTextarea
                            label="What is your study goal? *"
                            placeholder="e.g. Study Computer Science in the UK, pursue a Master's in Business in Canada…"
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="pt-2">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting}
                      className="w-full h-14 rounded-2xl font-black text-base bg-primary text-white shadow-xl shadow-primary/25 hover:bg-primary/90 hover:scale-[1.01] active:scale-[0.99] transition-all"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                          Submitting…
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 w-4 h-4" />
                          Submit Application
                        </>
                      )}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground mt-3">
                      By submitting, you agree to be contacted by a Basechan counselor.
                    </p>
                  </div>
                </form>
              </Form>
            </motion.div>

            {/* Left 40% — Image panel */}
            <motion.div
              variants={imageApplyVariants}
              initial="initial"
              animate="animate"
              className="hidden lg:block relative lg:w-[40%] overflow-hidden"
            >
              <img
                src={HERO_IMAGE}
                alt="Students on campus"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-background/40 to-transparent" />
              {/* Floating card overlay */}
              <div className="absolute bottom-10 left-6 right-6 bg-black/50 backdrop-blur-md rounded-2xl p-5 ring-1 ring-white/10">
                <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">Applications processed</p>
                <p className="text-white text-2xl font-black">10,000+</p>
                <p className="text-white/70 text-sm mt-1">Across 50+ partner institutions worldwide</p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP: SUCCESS
        ══════════════════════════════════════════════════════════════════ */}
        {step === 'success' && (
          <motion.div
            key="success"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-background"
          >
            {/* Animated check */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 20, delay: 0.1 } }}
              className="relative mb-8"
            >
              {/* Glow ring */}
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl scale-150 animate-pulse" />
              <div className="relative w-28 h-28 rounded-full bg-primary/10 ring-4 ring-primary/20 flex items-center justify-center">
                <CheckCircle2 className="w-14 h-14 text-primary" strokeWidth={1.5} />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.55 } }}
              className="max-w-md"
            >
              <h2 className="text-4xl font-black tracking-tight text-foreground mb-3">
                You're all set!
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                Thank you for reaching out. An agent will contact you shortly.
              </p>

              {/* Lead ID badge */}
              <div className="inline-flex flex-col items-center gap-1 bg-muted/60 rounded-2xl px-8 py-5 ring-1 ring-border mb-10">
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  Your Reference Number
                </span>
                <span className="text-3xl font-black tracking-tight text-primary font-mono">
                  {leadId}
                </span>
                <span className="text-xs text-muted-foreground mt-1">
                  Save this number — you'll need it to track your application.
                </span>
              </div>

              {/* Next steps */}
              <div className="flex flex-col gap-3 text-left mb-10">
                {[
                  ['📧', 'Check your email', 'A confirmation has been sent to your inbox.'],
                  ['📞', 'Expect a call', 'Our team typically follows up within 24 hours.'],
                  ['📋', 'Prepare documents', 'Have your transcripts and passport ready.'],
                ].map(([icon, title, desc]) => (
                  <div key={title} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40">
                    <span className="text-lg">{icon}</span>
                    <div>
                      <p className="text-sm font-bold text-foreground">{title}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="outline"
                className="rounded-full px-8 font-bold"
                onClick={() => {
                  setStep('welcome');
                  inquiryForm.reset();
                  applyForm.reset();
                  setLeadId('');
                }}
              >
                Start Another Application
              </Button>
            </motion.div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}