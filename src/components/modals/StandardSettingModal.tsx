"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Pencil, Trash2, SlidersHorizontal, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

import { useUIStore } from "@/store/useUIStore";
import { useSettingsDataStore, SettingItem } from "@/store/useSettingsDataStore";
import { cn } from "@/lib/utils";

// ─── Form Schema ─────────────────────────────────────────────────────────────
const settingItemSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

type SettingItemFormValues = z.infer<typeof settingItemSchema>;

interface StandardSettingModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  settingId?: string;
  settingTitle?: string;
}

const EMPTY_SETTING_ITEMS: SettingItem[] = [];

export function StandardSettingModal({
  isOpen,
  onClose,
  settingId: propSettingId,
  settingTitle: propSettingTitle,
}: StandardSettingModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SettingItem | null>(null);

  // Retrieve global modal state & payload from useUIStore
  const storeModalType = useUIStore((state) => state.modalType);
  const storeModalData = useUIStore((state) => state.modalData);
  const storeCloseModal = useUIStore((state) => state.closeModal);

  const isModalOpen =
    isOpen !== undefined
      ? isOpen
      : storeModalType === "standard-setting" || storeModalType === "admin-setting";

  const handleClose = onClose || storeCloseModal;

  // Resolve settingId & settingTitle from props or store payload
  const settingId = propSettingId || storeModalData?.settingId || storeModalData?.item?.id || "lead-source";
  const settingTitle =
    propSettingTitle || storeModalData?.settingTitle || storeModalData?.item?.label || storeModalData?.title || "Setting";

  // Zustand Store Operations
  const rawSettingsList = useSettingsDataStore((state) => state.data[settingId]);
  const settingsList = rawSettingsList || EMPTY_SETTING_ITEMS;
  const addItem = useSettingsDataStore((state) => state.addItem);
  const updateItem = useSettingsDataStore((state) => state.updateItem);
  const deleteItem = useSettingsDataStore((state) => state.deleteItem);

  const form = useForm<SettingItemFormValues>({
    resolver: zodResolver(settingItemSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const handleAddNew = () => {
    setSelectedItem(null);
    form.reset({ name: "", description: "" });
    setIsEditing(true);
  };

  const handleStartEdit = (item: SettingItem) => {
    setSelectedItem(item);
    form.reset({ name: item.name, description: item.description || "" });
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    deleteItem(settingId, id);
  };

  const onSubmit = (values: SettingItemFormValues) => {
    if (selectedItem) {
      updateItem(settingId, selectedItem.id, values);
    } else {
      addItem(settingId, values);
    }
    setIsEditing(false);
    setSelectedItem(null);
    form.reset();
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="flex flex-col max-h-[85vh] w-full max-w-2xl rounded-[28px] bg-[#FEF7FF] dark:bg-[#141218] p-0 overflow-hidden border-none shadow-xl">
        {/* ── 1. Static Header ── */}
        <div className="shrink-0 p-6 pb-4 border-b border-muted flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-semibold tracking-tight text-foreground">
                Manage {settingTitle}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Add, edit, or configure settings for {settingTitle.toLowerCase()}.
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* ── 2. Scrollable Body with AnimatePresence ── */}
        <div className="flex-1 overflow-y-auto scrollbar-hide relative">
          <AnimatePresence mode="wait">
            {!isEditing ? (
              /* ── DATA LIST VIEW ── */
              <motion.div
                key="list"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="p-6 h-full"
              >
                {settingsList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3">
                      <SlidersHorizontal className="h-6 w-6 opacity-40" />
                    </div>
                    <p className="font-semibold text-foreground text-sm">No items found</p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                      No configuration items exist for {settingTitle.toLowerCase()}. Click "+ Add New" to create one.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {settingsList.map((item) => (
                      <div
                        key={item.id}
                        className="group flex items-center justify-between p-4 rounded-2xl bg-card border border-border/70 hover:border-border transition-all"
                      >
                        <div className="min-w-0 flex-1 pr-4">
                          <h4 className="font-medium text-sm text-foreground truncate">{item.name}</h4>
                          {item.description && (
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleStartEdit(item)}
                            className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit {item.name}</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(item.id)}
                            className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete {item.name}</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              /* ── ADD / EDIT FORM VIEW ── */
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="p-6 h-full"
              >
                <Form {...form}>
                  <form
                    id="standard-setting-form"
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    {/* Item Name */}
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            {settingTitle} Name *
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Input
                                placeholder={`e.g. ${settingTitle} Option`}
                                className="h-12 border-none bg-transparent px-4 py-2 text-sm font-medium focus-visible:ring-0"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Item Description */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem className="flex flex-col gap-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">
                            Description (Optional)
                          </Label>
                          <FormControl>
                            <div className="group rounded-t-md border-b-2 border-transparent focus-within:border-primary bg-muted/40 transition-all">
                              <Textarea
                                placeholder="Add a description or guidelines for this setting..."
                                className="min-h-[100px] border-none bg-transparent px-4 py-3 text-sm leading-relaxed focus-visible:ring-0"
                                {...field}
                              />
                            </div>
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
              onClick={handleAddNew}
              className="rounded-full font-semibold px-6 gap-2"
            >
              <Plus className="h-4 w-4" />
              Add New
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setIsEditing(false);
                  setSelectedItem(null);
                }}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="standard-setting-form"
                className="rounded-full font-semibold px-6"
              >
                Save
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}