"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Pencil, Trash2, Sliders, Check, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { useUIStore } from "@/store/useUIStore";
import {
  useCustomFieldsStore,
  CustomField,
  FieldType,
} from "@/store/useCustomFieldsStore";
import { cn } from "@/lib/utils";

// ─── Field Schema ─────────────────────────────────────────────────────────────
const fieldFormSchema = z.object({
  label: z.string().min(1, "Field label is required"),
  key: z
    .string()
    .min(1, "Key is required")
    .regex(/^[a-z0-9_]+$/, "Key must contain only lowercase letters, numbers, and underscores"),
  type: z.enum(["text", "email", "select", "date", "phone"] as const),
  isRequired: z.boolean().default(false),
  isVisibleInTable: z.boolean().default(true),
});

type FieldFormValues = z.infer<typeof fieldFormSchema>;

interface CustomFieldsManagerModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function CustomFieldsManagerModal({
  isOpen,
  onClose,
}: CustomFieldsManagerModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingField, setEditingField] = useState<CustomField | null>(null);

  // Retrieve global modal state & handlers
  const storeModalType = useUIStore((state) => state.modalType);
  const storeCloseModal = useUIStore((state) => state.closeModal);

  const isModalOpen =
    isOpen !== undefined
      ? isOpen
      : storeModalType === "custom-fields" || storeModalType === "lead-csv-fields";

  const handleClose = onClose || storeCloseModal;

  // Zustand Custom Fields Store
  const fields = useCustomFieldsStore((state) => state.fields);
  const addField = useCustomFieldsStore((state) => state.addField);
  const updateField = useCustomFieldsStore((state) => state.updateField);
  const deleteField = useCustomFieldsStore((state) => state.deleteField);

  const form = useForm<FieldFormValues>({
    resolver: zodResolver(fieldFormSchema),
    defaultValues: {
      label: "",
      key: "",
      type: "text",
      isRequired: false,
      isVisibleInTable: true,
    },
  });

  const handleAddNew = () => {
    setEditingField(null);
    form.reset({
      label: "",
      key: "",
      type: "text",
      isRequired: false,
      isVisibleInTable: true,
    });
    setIsEditing(true);
  };

  const handleStartEdit = (field: CustomField) => {
    setEditingField(field);
    form.reset({
      label: field.label,
      key: field.key,
      type: field.type,
      isRequired: field.isRequired,
      isVisibleInTable: field.isVisibleInTable,
    });
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    deleteField(id);
  };

  const onSubmit = (values: FieldFormValues) => {
    if (editingField) {
      updateField(editingField.id, values);
    } else {
      addField(values);
    }
    setIsEditing(false);
    setEditingField(null);
    form.reset();
  };

  // Helper to auto-generate slug/key from label on new items
  const handleLabelChange = (val: string) => {
    form.setValue("label", val);
    if (!editingField) {
      const generatedKey = val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s_]/g, "")
        .replace(/\s+/g, "_");
      form.setValue("key", generatedKey);
    }
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="flex flex-col max-h-[85vh] w-full max-w-3xl rounded-[28px] bg-background text-foreground p-0 overflow-hidden border-none shadow-xl">
        {/* ── 1. Static Header ── */}
        <div className="shrink-0 p-6 pb-4 border-b border-muted flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
                Manage Data Fields & Columns
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Configure headers, field types, and default table visibility for student & lead records.
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* ── 2. Scrollable Body with AnimatePresence ── */}
        <div className="flex-1 overflow-y-auto scrollbar-hide relative">
          <AnimatePresence mode="wait">
            {!isEditing ? (
              /* ── VIEW COMPONENT (SCHEMA LIST) ── */
              <motion.div
                key="view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="p-6 h-full flex flex-col gap-4"
              >
                {fields.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3">
                      <Sliders className="h-6 w-6 opacity-40" />
                    </div>
                    <p className="font-semibold text-foreground text-sm">No custom fields defined</p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                      Click "+ Add New Field" to construct your first custom record header.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {fields.map((field) => (
                      <div
                        key={field.id}
                        className="group flex items-center justify-between p-4 rounded-2xl bg-card border border-border/70 hover:border-border transition-all"
                      >
                        {/* Left: Label & Key */}
                        <div className="min-w-0 flex-1 pr-4">
                          <h4 className="font-semibold text-sm text-foreground truncate">
                            {field.label}
                          </h4>
                          <p className="text-xs text-muted-foreground font-mono mt-0.5">
                            {field.key}
                          </p>
                        </div>

                        {/* Middle: Badges */}
                        <div className="flex items-center gap-2 mr-4">
                          <Badge
                            variant="secondary"
                            className="capitalize text-[10px] font-bold px-2 py-0.5 rounded-full"
                          >
                            {field.type}
                          </Badge>

                          {field.isRequired && (
                            <Badge
                              variant="outline"
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full border-destructive/40 bg-destructive/10 text-destructive"
                            >
                              Required
                            </Badge>
                          )}

                          {field.isVisibleInTable && (
                            <Badge
                              variant="outline"
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full border-primary/30 bg-primary/5 text-primary"
                            >
                              Table View
                            </Badge>
                          )}
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleStartEdit(field)}
                            className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit {field.label}</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(field.id)}
                            className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete {field.label}</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              /* ── EDIT COMPONENT (CONFIGURATION FORM) ── */
              <motion.div
                key="edit"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="p-6 h-full flex flex-col gap-4"
              >
                <Form {...form}>
                  <form
                    id="custom-field-form"
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    {/* Field Label */}
                    <FormField
                      control={form.control}
                      name="label"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Field Label *
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Input
                                placeholder="e.g. Destination Country"
                                className="h-12 border-none bg-transparent px-4 py-2 text-sm font-medium focus-visible:ring-0"
                                value={field.value}
                                onChange={(e) => handleLabelChange(e.target.value)}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Data Key / Slug */}
                    <FormField
                      control={form.control}
                      name="key"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Data Key / Identifier *
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Input
                                placeholder="e.g. destination_country"
                                disabled={!!editingField}
                                className="h-12 border-none bg-transparent px-4 py-2 text-sm font-mono focus-visible:ring-0 disabled:opacity-60"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Field Type */}
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Field Data Type *
                          </Label>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="h-12 bg-muted/40 border-none border-b-2 border-transparent focus:border-primary rounded-t-md px-4 text-sm font-medium">
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="text">Text Input</SelectItem>
                              <SelectItem value="email">Email Address</SelectItem>
                              <SelectItem value="phone">Phone Number</SelectItem>
                              <SelectItem value="select">Select Dropdown</SelectItem>
                              <SelectItem value="date">Date Picker</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Switches */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <FormField
                        control={form.control}
                        name="isRequired"
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-2xl bg-card border border-border/70 p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-sm font-medium text-foreground">
                                Required Field
                              </FormLabel>
                              <p className="text-xs text-muted-foreground">
                                Mandatory during lead intake
                              </p>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="isVisibleInTable"
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-2xl bg-card border border-border/70 p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-sm font-medium text-foreground">
                                Default Table View
                              </FormLabel>
                              <p className="text-xs text-muted-foreground">
                                Display column in main list
                              </p>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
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
              onClick={handleAddNew}
              className="rounded-full font-semibold px-6 gap-2"
            >
              <Plus className="h-4 w-4" />
              Add New Field
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setIsEditing(false);
                  setEditingField(null);
                }}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="custom-field-form"
                className="rounded-full font-semibold px-6"
              >
                Save Field
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
