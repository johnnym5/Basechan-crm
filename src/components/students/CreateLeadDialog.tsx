"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStudents } from "@/hooks/useStudents";
import { useInstitutes } from "@/hooks/useInstitutes";
import { useState, useEffect } from "react";
import { Application, Branch, UserProfile } from "@/lib/types";
import { collection, query, getDocs, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useUIStore } from "@/store/useUIStore";
import { useAuth } from "@/context/AuthContext";

const STUDENT_STATUS_OPTIONS = ["Lead", "Contacted", "Qualified", "Nurturing", "Converted", "Applied", "Reviewing", "Accepted", "Enrolled", "Withdrawn"] as const;

const formSchema = z.object({
  // Step 1: Core Identity
  businessModel: z.enum(["B2B", "B2C"]),
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").or(z.literal("")),
  phone: z.string().min(5, "Invalid phone number").or(z.literal("")),
  dob: z.string().optional(),
  gender: z.string().optional(),

  // Step 2: Background & Research
  highestEducation: z.string().optional(),
  workExperience: z.string().optional(),
  testScore: z.string().optional(),
  linkedIn: z.string().optional(),
  utmSource: z.string().optional(),

  // Step 3: Academic Intent
  country: z.string().min(2, "Nationality is required").or(z.literal("")),
  destinationCountry: z.string().optional(),
  studyLevel: z.string().optional(),
  areaOfInterest: z.string().optional(),
  schoolId: z.string().optional(),
  program: z.string().optional(),
  intake: z.string().optional(),
  fundingSource: z.string().optional(),

  // Step 4: Internal Setup
  branch: z.string().optional(),
  counselorId: z.string().optional().or(z.literal("")),
  status: z.enum(STUDENT_STATUS_OPTIONS),
  assignedAgentId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateLeadDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] p-0 rounded-[28px] overflow-hidden bg-[#FEF7FF] dark:bg-[#141218] border-none shadow-2xl scrollbar-hide">
        <DialogTitle className="sr-only">Add new contact</DialogTitle>
        <DialogDescription className="sr-only">Create a new contact or lead</DialogDescription>
        <CreateLeadForm onOpenChange={onOpenChange} />
      </DialogContent>
    </Dialog>
  );
}

function CreateLeadForm({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const { addStudent } = useStudents();
  const { agencyId } = useAuth();
  const { institutes: schools } = useInstitutes();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const { toast } = useToast();
  
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staff, setStaff] = useState<UserProfile[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const branchSnap = await getDocs(query(collection(db, "branches")));
      setBranches(branchSnap.docs.map(d => ({ id: d.id, ...d.data() } as Branch)));
      
      const staffSnap = await getDocs(query(collection(db, "users"), where("role", "in", ["admin", "counselor", "staff", "superadmin"])));
      setStaff(staffSnap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile)));
    };
    fetchData();
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessModel: "B2C",
      name: "",
      email: "",
      phone: "",
      dob: "",
      gender: "",
      highestEducation: "",
      workExperience: "",
      testScore: "",
      linkedIn: "",
      utmSource: "",
      country: "",
      destinationCountry: "",
      studyLevel: "",
      areaOfInterest: "",
      schoolId: "",
      program: "",
      intake: "",
      fundingSource: "",
      branch: "Head Office",
      counselorId: "",
      status: "Lead",
      assignedAgentId: "",
    },
  });

  const businessModel = form.watch("businessModel");

  async function onSubmit(values: FormValues) {
    const universityName = schools.find(s => s.id === values.schoolId)?.name || "";
    const counselorName = staff.find(s => s.uid === values.counselorId)?.fullName || "Unassigned";
    if (!agencyId) {
      toast({ title: "Unable to create lead", description: "Your agency access is not ready. Please refresh and try again.", variant: "destructive" });
      return;
    }
    
    const initialApp: Application = {
      id: crypto.randomUUID(),
      schoolId: values.schoolId || "",
      university: universityName,
      program: values.program || "",
      status: 'Pending',
      updatedAt: Date.now()
    };

    const payload = {
      ...values,
      agencyId,
      schoolId: values.schoolId || "",
      university: universityName,
      course: values.program,
      counselorName: counselorName,
      applications: values.schoolId ? [initialApp] : [],
      tags: [values.businessModel],
      userId: "",
      dob: values.dob ? new Date(values.dob).getTime() : undefined
    };

    try {
      await addStudent(payload);
      toast({
        title: "Success",
        description: "Contact created successfully.",
        variant: "default",
      });
      form.reset();
      setStep(1);
      
      const uiStore = useUIStore.getState() as any;
      if (typeof uiStore.closeModal === "function") {
        uiStore.closeModal();
      } else {
        onOpenChange(false);
      }
    } catch (e) {
      toast({
        title: "Error",
        description: "Could not create contact. Please try again.",
        variant: "destructive",
      });
    }
  }

  const handleNext = async () => {
    let fieldsToValidate: any[] = [];
    if (step === 1) fieldsToValidate = ["name", "email", "phone", "businessModel"];
    if (step === 2) fieldsToValidate = ["highestEducation", "workExperience", "testScore", "linkedIn", "utmSource"];
    if (step === 3) fieldsToValidate = ["country", "destinationCountry", "studyLevel", "areaOfInterest", "schoolId", "program", "intake", "fundingSource"];

    const valid = await form.trigger(fieldsToValidate);
    if (valid) {
      setDirection(1);
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setDirection(-1);
    setStep(step - 1);
  };

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 100 : -100,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      zIndex: 0,
      x: dir < 0 ? 100 : -100,
      opacity: 0,
      position: "absolute" as const,
      top: 0,
      left: 0,
      right: 0,
    }),
  };

  const stepTitles = ["Core Identity", "Background & Research", "Academic Intent", "Internal Setup"];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col min-h-[550px] relative">
        <div className="p-8 pb-2">
          <h2 className="text-xl text-slate-900 dark:text-slate-100 font-medium">Add new contact</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {stepTitles[step - 1]}
          </p>
          <div className="flex gap-1 mt-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={cn("h-1 flex-1 rounded-full", step >= i ? "bg-primary" : "bg-slate-200 dark:bg-white/10")} />
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-hidden relative px-8 py-2">
          <AnimatePresence initial={false} custom={direction}>
            {/* STEP 1: Core Identity */}
            {step === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="space-y-4"
              >
                <div className="flex bg-slate-200/50 dark:bg-white/5 p-1 rounded-full w-full relative">
                  <div
                    className={cn(
                      "absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white dark:bg-white/10 rounded-full shadow-sm transition-transform duration-300 ease-in-out",
                      businessModel === "B2B" ? "translate-x-full" : "translate-x-0"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => form.setValue("businessModel", "B2C")}
                    className={cn(
                      "flex-1 py-2 text-sm font-medium z-10 transition-colors rounded-full",
                      businessModel === "B2C" ? "text-primary dark:text-white" : "text-slate-500 dark:text-slate-400"
                    )}
                  >
                    B2C (Direct Student)
                  </button>
                  <button
                    type="button"
                    onClick={() => form.setValue("businessModel", "B2B")}
                    className={cn(
                      "flex-1 py-2 text-sm font-medium z-10 transition-colors rounded-full",
                      businessModel === "B2B" ? "text-primary dark:text-white" : "text-slate-500 dark:text-slate-400"
                    )}
                  >
                    B2B (Sub-Agent / Partner)
                  </button>
                </div>

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative">
                          <Input
                            {...field}
                            className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus-visible:border-b-primary rounded-t-lg rounded-b-none focus-visible:ring-0 shadow-none"
                            placeholder="Jane Doe"
                          />
                          <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium">Full Name</FormLabel>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...field}
                              className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus-visible:border-b-primary rounded-t-lg rounded-b-none focus-visible:ring-0 shadow-none"
                              placeholder="jane@example.com"
                            />
                            <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium">Email Address</FormLabel>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...field}
                              className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus-visible:border-b-primary rounded-t-lg rounded-b-none focus-visible:ring-0 shadow-none"
                              placeholder="+123..."
                            />
                            <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium">Phone Number</FormLabel>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dob"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type="date"
                              {...field}
                              className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus-visible:border-b-primary rounded-t-lg rounded-b-none focus-visible:ring-0 shadow-none"
                            />
                            <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium">Date of Birth</FormLabel>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Gender</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 2: Background & Research */}
            {step === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="space-y-4 w-full"
              >
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="highestEducation"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Highest Education</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="High School">High School</SelectItem>
                            <SelectItem value="Diploma">Diploma</SelectItem>
                            <SelectItem value="Bachelors">Bachelors Degree</SelectItem>
                            <SelectItem value="Masters">Masters Degree</SelectItem>
                            <SelectItem value="PhD">PhD</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="workExperience"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Work Experience</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="None">None / Fresher</SelectItem>
                            <SelectItem value="1-3 Years">1 - 3 Years</SelectItem>
                            <SelectItem value="3-5 Years">3 - 5 Years</SelectItem>
                            <SelectItem value="5+ Years">5+ Years</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="testScore"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">English Proficiency</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="IELTS">IELTS</SelectItem>
                            <SelectItem value="TOEFL">TOEFL</SelectItem>
                            <SelectItem value="PTE">PTE</SelectItem>
                            <SelectItem value="Duolingo">Duolingo</SelectItem>
                            <SelectItem value="None">Not Taken Yet</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="utmSource"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Lead Source</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                            <SelectItem value="Facebook">Facebook</SelectItem>
                            <SelectItem value="Instagram">Instagram</SelectItem>
                            <SelectItem value="Website">Website</SelectItem>
                            <SelectItem value="Referral">Referral</SelectItem>
                            <SelectItem value="Walk-in">Walk-in</SelectItem>
                            <SelectItem value="Event">Event / Fair</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="linkedIn"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative">
                          <Input
                            {...field}
                            className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus-visible:border-b-primary rounded-t-lg rounded-b-none focus-visible:ring-0 shadow-none"
                            placeholder="linkedin.com/in/janedoe"
                          />
                          <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium">LinkedIn / Social URL</FormLabel>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </motion.div>
            )}

            {/* STEP 3: Academic Intent */}
            {step === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="space-y-4 w-full"
              >
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...field}
                              className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus-visible:border-b-primary rounded-t-lg rounded-b-none focus-visible:ring-0 shadow-none"
                              placeholder="e.g. Nigeria"
                            />
                            <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium">Nationality</FormLabel>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="destinationCountry"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Destination Country</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                            <SelectItem value="United States">United States</SelectItem>
                            <SelectItem value="Canada">Canada</SelectItem>
                            <SelectItem value="Australia">Australia</SelectItem>
                            <SelectItem value="Europe">Europe</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="studyLevel"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Target Study Level</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                            <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                            <SelectItem value="PhD">PhD / Doctorate</SelectItem>
                            <SelectItem value="Pathway">Pathway / Foundation</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="areaOfInterest"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Area of Interest</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Business & Management">Business & Management</SelectItem>
                            <SelectItem value="Computing & IT">Computing & IT</SelectItem>
                            <SelectItem value="Engineering">Engineering</SelectItem>
                            <SelectItem value="Health & Medicine">Health & Medicine</SelectItem>
                            <SelectItem value="Arts & Design">Arts & Design</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="schoolId"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">University (Optional)</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Undecided</SelectItem>
                            {schools.map(s => (
                              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="program"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Course (Optional)</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Undecided</SelectItem>
                            <SelectItem value="BSc Computer Science">BSc Computer Science</SelectItem>
                            <SelectItem value="MSc Data Science">MSc Data Science</SelectItem>
                            <SelectItem value="MBA">MBA</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="intake"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...field}
                              className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus-visible:border-b-primary rounded-t-lg rounded-b-none focus-visible:ring-0 shadow-none"
                              placeholder="e.g. Sept 2025"
                            />
                            <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium">Intake Term</FormLabel>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fundingSource"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Funding Source</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Self-Funded">Self-Funded</SelectItem>
                            <SelectItem value="Parents/Family">Parents/Family</SelectItem>
                            <SelectItem value="Government Scholarship">Government Scholarship</SelectItem>
                            <SelectItem value="Bank Loan">Bank Loan</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 4: Internal Setup */}
            {step === 4 && (
              <motion.div
                key="step4"
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="space-y-4 w-full"
              >
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="branch"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Branch Office</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Head Office">Head Office</SelectItem>
                            {branches.map(b => (
                              <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="counselorId"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="relative">
                              <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Assigned Counselor</FormLabel>
                            </div>
                          </FormControl>
                          <SelectContent>
                            {staff.map(s => (
                              <SelectItem key={s.uid} value={s.uid}>{s.fullName || "Unknown"}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <div className="relative">
                            <SelectTrigger className="pt-6 pb-2 px-4 h-14 bg-slate-100 dark:bg-white/5 border-b-2 border-x-0 border-t-0 border-b-transparent focus:border-b-primary rounded-t-lg rounded-b-none focus:ring-0 shadow-none">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <FormLabel className="absolute left-4 top-2 text-[10px] text-slate-500 font-medium z-10 pointer-events-none">Initial Status</FormLabel>
                          </div>
                        </FormControl>
                        <SelectContent>
                          {STUDENT_STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-6 flex justify-between items-center mt-auto">
          {step < 4 ? (
            <>
              {step === 1 ? <div /> : (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleBack}
                  className="rounded-full font-medium text-primary hover:bg-primary/10 hover:text-primary"
                >
                  Back
                </Button>
              )}
              <Button
                type="button"
                onClick={handleNext}
                className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-none font-medium"
              >
                Next
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={handleBack}
                className="rounded-full font-medium text-primary hover:bg-primary/10 hover:text-primary"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-none font-medium"
              >
                Save contact
              </Button>
            </>
          )}
        </div>
      </form>
    </Form>
  );
}
