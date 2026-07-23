"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { format } from "date-fns";
import { CalendarIcon, User, GraduationCap, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";

// ─── Lead Form Schema ─────────────────────────────────────────────────────────
const leadFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("A valid email is required"),
  mobile: z.string().min(10, "A valid mobile number is required"),
  birthday: z.date().optional(),
  gender: z.string().optional(),
  country: z.string().min(1, "Country is required"),
  state: z.string().optional(),
  city: z.string().optional(),
  highestEducation: z.string().optional(),
  areaOfInterest: z.string().optional(),
  testscore: z.string().optional(),
  destinationCountry: z.string().min(1, "Destination country is required"),
  source: z.string().min(1, "Lead source is required"),
  comment: z.string().optional(),
});

type LeadFormValues = z.infer<typeof leadFormSchema>;

// ─── Status Badge Colors ──────────────────────────────────────────────────────
const statusColors: Record<string, string> = {
  New: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200",
  Contacted: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200",
  Qualified: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200",
  Proposal: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 border-indigo-200",
  Converted: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200",
  Lost: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200",
};

interface LeadProfileModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function LeadProfileModal({ isOpen, onClose }: LeadProfileModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Retrieve modal state & payload from UI store
  const storeModalType = useUIStore((state) => state.modalType);
  const storeModalData = useUIStore((state) => state.modalData);
  const storeCloseModal = useUIStore((state) => state.closeModal);

  const isModalOpen = isOpen !== undefined ? isOpen : (storeModalType === "lead-profile" || storeModalType === "student-profile");
  const handleClose = onClose || storeCloseModal;

  const leadData = storeModalData?.lead || storeModalData || {};

  const nameParts = (leadData.name || "").split(" ");
  const defaultFirstName = leadData.firstName || nameParts[0] || "";
  const defaultLastName = leadData.lastName || nameParts.slice(1).join(" ") || "";

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      firstName: defaultFirstName,
      lastName: defaultLastName,
      email: leadData.email || "",
      mobile: leadData.mobile || leadData.phone || "",
      birthday: leadData.birthday ? new Date(leadData.birthday) : undefined,
      gender: leadData.gender || "",
      country: leadData.country || "",
      state: leadData.state || "",
      city: leadData.city || "",
      highestEducation: leadData.highestEducation || "",
      areaOfInterest: leadData.areaOfInterest || "",
      testscore: leadData.testscore || "",
      destinationCountry: leadData.destinationCountry || "",
      source: leadData.source || leadData.utmSource || "",
      comment: leadData.comment || "",
    },
  });

  const onSubmit = async (values: LeadFormValues) => {
    setIsSaving(true);
    try {
      if (storeModalData?.onSave) {
        await storeModalData.onSave(values);
      }
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to save lead profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const displayName = leadData.name || `${form.watch("firstName")} ${form.watch("lastName")}`.trim() || "Lead Profile";
  const displayStatus = leadData.status || "New";

  return (
    <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="flex flex-col max-h-[85vh] w-full max-w-3xl rounded-[28px] bg-[#FEF7FF] dark:bg-[#141218] p-0 overflow-hidden border-none shadow-xl">
        {/* ── 1. Static Header ── */}
        <div className="shrink-0 p-6 pb-4 border-b border-muted flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xl">
              {displayName.charAt(0).toUpperCase() || <User className="w-6 h-6" />}
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold tracking-tight text-foreground">
                {displayName}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Lead Profile View and Edit Carousel
              </DialogDescription>
              <div className="mt-1 flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn(
                    "font-bold uppercase text-[10px] px-2 py-0.5 rounded-full border",
                    statusColors[displayStatus] || "bg-muted text-muted-foreground"
                  )}
                >
                  {displayStatus}
                </Badge>
                {leadData.email && (
                  <span className="text-xs text-muted-foreground font-medium">
                    {leadData.email}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. Scrollable Body with AnimatePresence ── */}
        <div className="flex-1 overflow-y-auto scrollbar-hide relative">
          <AnimatePresence mode="wait">
            {!isEditing ? (
              /* ── VIEW MODE ── */
              <motion.div
                key="view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="p-6 h-full"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Field 1: First Name */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">First Name</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("firstName") || "—"}</span>
                  </div>

                  {/* Field 2: Last Name */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Last Name</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("lastName") || "—"}</span>
                  </div>

                  {/* Field 3: Email */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Email Address</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("email") || "—"}</span>
                  </div>

                  {/* Field 4: Mobile */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Mobile Phone</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("mobile") || "—"}</span>
                  </div>

                  {/* Field 5: Birthday */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Birthday</span>
                    <span className="text-sm font-medium text-foreground">
                      {form.watch("birthday") ? format(form.watch("birthday")!, "PPP") : "—"}
                    </span>
                  </div>

                  {/* Field 6: Gender */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Gender</span>
                    <span className="text-sm font-medium text-foreground capitalize">{form.watch("gender") || "—"}</span>
                  </div>

                  {/* Field 7: Country */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Country of Origin</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("country") || "—"}</span>
                  </div>

                  {/* Field 8: State */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">State / Province</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("state") || "—"}</span>
                  </div>

                  {/* Field 9: City */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">City</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("city") || "—"}</span>
                  </div>

                  {/* Field 10: Highest Education */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Highest Education</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("highestEducation") || "—"}</span>
                  </div>

                  {/* Field 11: Area of Interest */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Area of Interest</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("areaOfInterest") || "—"}</span>
                  </div>

                  {/* Field 12: Test Score */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Test Score</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("testscore") || "—"}</span>
                  </div>

                  {/* Field 13: Destination Country */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Destination Country</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("destinationCountry") || "—"}</span>
                  </div>

                  {/* Field 14: Lead Source */}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted-foreground">Lead Source</span>
                    <span className="text-sm font-medium text-foreground">{form.watch("source") || "—"}</span>
                  </div>

                  {/* Field 15: Comment */}
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <span className="text-xs font-medium text-muted-foreground">Additional Comments</span>
                    <span className="text-sm font-medium text-foreground leading-relaxed">{form.watch("comment") || "—"}</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* ── EDIT MODE ── */
              <motion.div
                key="edit"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="p-6 h-full"
              >
                <Form {...form}>
                  <form id="lead-profile-form" onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Field 1: First Name */}
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">First Name *</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 2: Last Name */}
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Last Name</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 3: Email */}
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Email Address *</Label>
                          <FormControl>
                            <Input type="email" className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 4: Mobile */}
                    <FormField
                      control={form.control}
                      name="mobile"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Mobile Phone *</Label>
                          <FormControl>
                            <Input type="tel" className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 5: Birthday */}
                    <FormField
                      control={form.control}
                      name="birthday"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Birthday</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-left font-normal bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2 h-10",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? format(field.value, "PPP") : "Pick a date"}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 6: Gender */}
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Gender</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 7: Country */}
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Country of Origin *</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 8: State */}
                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">State / Province</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 9: City */}
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">City</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 10: Highest Education */}
                    <FormField
                      control={form.control}
                      name="highestEducation"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Highest Education</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 11: Area of Interest */}
                    <FormField
                      control={form.control}
                      name="areaOfInterest"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Area of Interest</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 12: Test Score */}
                    <FormField
                      control={form.control}
                      name="testscore"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Test Score</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 13: Destination Country */}
                    <FormField
                      control={form.control}
                      name="destinationCountry"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Destination Country *</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 14: Lead Source */}
                    <FormField
                      control={form.control}
                      name="source"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1">
                          <Label className="text-xs text-muted-foreground font-medium">Lead Source *</Label>
                          <FormControl>
                            <Input className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field 15: Comment */}
                    <FormField
                      control={form.control}
                      name="comment"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1 md:col-span-2">
                          <Label className="text-xs text-muted-foreground font-medium">Comment</Label>
                          <FormControl>
                            <Textarea className="bg-surface-variant rounded-t-md border-b-2 border-transparent focus:border-primary px-4 py-2 min-h-[80px]" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </form>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── 3. Pinned Footer ── */}
        <div className="shrink-0 p-4 border-t border-muted bg-background/80 backdrop-blur flex justify-end gap-3">
          {!isEditing ? (
            <Button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-full font-semibold px-6"
            >
              Edit Profile
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsEditing(false)}
                className="rounded-full"
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="lead-profile-form"
                className="rounded-full font-semibold px-6"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}