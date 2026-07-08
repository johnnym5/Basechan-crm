import { useEffect, useState } from "react";
import { Student } from "@/lib/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Form Schema
const studentFormSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  dob: z.string().optional(),
  gender: z.string().optional(),
  email: z.string().email("Invalid email"),
  alternateEmail: z.string().email("Invalid email").optional().or(z.literal('')),
  phone: z.string().min(5, "Phone is required"),
  alternateMobile: z.string().optional(),
  country: z.string().min(2, "Country is required"),
  state: z.string().optional(),
  city: z.string().optional(),
  highestEducation: z.string().optional(),
  areaOfInterest: z.string().optional(),
  intake: z.string().optional(),
  preferredIntakeYear: z.string().optional(),
  destinationCountry: z.string().optional(),
  testScore: z.string().optional(),
  utmSource: z.string().optional(),
  branch: z.string().optional(),
  notes: z.string().optional(),
});

type StudentFormValues = z.infer<typeof studentFormSchema>;

interface EditStudentFormProps {
  student: Student;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Student>) => Promise<void> | void;
}

export function EditStudentForm({ student, isOpen, onClose, onSave }: EditStudentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      firstName: student.name.split(' ')[0] || '',
      lastName: student.name.split(' ').slice(1).join(' ') || '',
      dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '',
      gender: student.gender || '',
      email: student.email || '',
      alternateEmail: student.alternateEmail || '',
      phone: student.phone || '',
      alternateMobile: student.alternateMobile || '',
      country: student.country || '',
      state: student.state || '',
      city: student.city || '',
      highestEducation: student.highestEducation || '',
      areaOfInterest: student.areaOfInterest || student.course || '',
      intake: student.intake || '',
      preferredIntakeYear: student.preferredIntakeYear || '',
      destinationCountry: student.destinationCountry || '',
      testScore: student.testScore || '',
      utmSource: student.utmSource || '',
      branch: student.branch || '',
      notes: student.notes || '',
    },
  });

  useEffect(() => {
    form.reset({
      firstName: student.name.split(' ')[0] || '',
      lastName: student.name.split(' ').slice(1).join(' ') || '',
      dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '',
      gender: student.gender || '',
      email: student.email || '',
      alternateEmail: student.alternateEmail || '',
      phone: student.phone || '',
      alternateMobile: student.alternateMobile || '',
      country: student.country || '',
      state: student.state || '',
      city: student.city || '',
      highestEducation: student.highestEducation || '',
      areaOfInterest: student.areaOfInterest || student.course || '',
      intake: student.intake || '',
      preferredIntakeYear: student.preferredIntakeYear || '',
      destinationCountry: student.destinationCountry || '',
      testScore: student.testScore || '',
      utmSource: student.utmSource || '',
      branch: student.branch || '',
      notes: student.notes || '',
    });
  }, [form, student]);

  const onSubmit = async (data: StudentFormValues) => {
    setIsSubmitting(true);
    // Construct updated student object
    const updatedData: Partial<Student> = {
      name: `${data.firstName} ${data.lastName}`.trim(),
      dob: data.dob ? new Date(data.dob).getTime() : undefined,
      gender: data.gender,
      email: data.email,
      alternateEmail: data.alternateEmail,
      phone: data.phone,
      alternateMobile: data.alternateMobile,
      country: data.country,
      state: data.state,
      city: data.city,
      highestEducation: data.highestEducation,
      areaOfInterest: data.areaOfInterest,
      intake: data.intake,
      preferredIntakeYear: data.preferredIntakeYear,
      destinationCountry: data.destinationCountry,
      testScore: data.testScore,
      utmSource: data.utmSource,
      branch: data.branch,
      notes: data.notes,
    };
    
    try {
      await onSave(updatedData);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[500px] sm:max-w-[500px] p-0 flex flex-col bg-slate-50 border-l border-slate-200">
        <SheetHeader className="p-6 pb-4 border-b border-slate-200 bg-white shadow-sm z-10">
          <SheetTitle className="text-xl font-bold text-slate-800">Edit Student Details</SheetTitle>
        </SheetHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-8 pb-10">
                {/* Personal Info */}
                <fieldset className="space-y-4">
                  <legend className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 border-b w-full pb-1">Personal Info</legend>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="firstName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">First Name</FormLabel>
                        <FormControl><Input placeholder="John" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="lastName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Last Name</FormLabel>
                        <FormControl><Input placeholder="Doe" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="dob" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Birthday</FormLabel>
                        <FormControl><Input type="date" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="gender" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-white h-9"><SelectValue placeholder="Select gender" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                </fieldset>

                {/* Contact Info */}
                <fieldset className="space-y-4">
                  <legend className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 border-b w-full pb-1">Contact Info</legend>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Email</FormLabel>
                        <FormControl><Input type="email" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="alternateEmail" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Alt. Email</FormLabel>
                        <FormControl><Input type="email" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Mobile</FormLabel>
                        <FormControl><Input type="tel" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="alternateMobile" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Alt. Mobile</FormLabel>
                        <FormControl><Input type="tel" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                </fieldset>

                {/* Location */}
                <fieldset className="space-y-4">
                  <legend className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 border-b w-full pb-1">Location</legend>
                  <div className="grid grid-cols-1 gap-4">
                    <FormField control={form.control} name="country" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Country</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="state" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">State / Province</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="city" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">City</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                </fieldset>

                {/* Academic Intent */}
                <fieldset className="space-y-4">
                  <legend className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 border-b w-full pb-1">Academic Intent</legend>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="highestEducation" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Highest Education</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="areaOfInterest" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Area of Interest</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="intake" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Preferred Intake</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="preferredIntakeYear" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Intake Year</FormLabel>
                        <FormControl><Input type="number" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="destinationCountry" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Destination</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="testScore" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Test Score</FormLabel>
                        <FormControl><Input placeholder="e.g. IELTS 7.5" {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                </fieldset>

                {/* Admin/Tracking */}
                <fieldset className="space-y-4">
                  <legend className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 border-b w-full pb-1">Admin & Tracking</legend>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="utmSource" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">UTM Source</FormLabel>
                        <FormControl><Input {...field} className="bg-white h-9" /></FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="branch" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-slate-600">Branch</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-white h-9"><SelectValue placeholder="Select Branch" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="HQ">Headquarters</SelectItem>
                            <SelectItem value="Branch A">Branch A</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-slate-600">Comment / Notes</FormLabel>
                      <FormControl><Textarea {...field} className="bg-white resize-none" rows={3} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )} />
                </fieldset>
              </div>
            </ScrollArea>
            
            <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 z-10 shadow-sm">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-9">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="h-9 bg-blue-600 hover:bg-blue-700 text-white">
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
