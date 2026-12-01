
"use client";

import React, { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTasks } from "@/hooks/useTasks";
import { useStudents } from "@/hooks/useStudents";
import { getStaffDisplayName, useCounselors } from "@/hooks/useCounselors";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Task } from "@/lib/types";
import { buildTaskUpdatePayload } from "@/services/task-form";

const KEEP_CURRENT_ASSIGNEE = "__keep_current_assignee__";

const formSchema = z.object({
  title: z.string().trim().min(3, "Task title must be at least 3 characters").max(200, "Task title is too long"),
  description: z.string().max(5000, "Description is too long").optional(),
  studentId: z.string().min(1, "Please select a student"),
  dueDate: z.string().min(1, "Due date is required"),
  assignedToId: z.string().min(1, "Please select an agency staff member"),
  priority: z.enum(["Low", "Medium", "High"]),
});

interface AddTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task;
}

export function AddTaskDialog({ open, onOpenChange, task }: AddTaskDialogProps) {
  const { addTask, updateTask } = useTasks();
  const { students, loading: studentsLoading } = useStudents();
  const { counselors, isLoading: staffLoading } = useCounselors();
  const { trustedIdentity, profile } = useAuth();
  const { toast } = useToast();
  const staffOptions = useMemo(() => {
    if (!profile || profile.agencyId !== trustedIdentity?.agencyId || counselors.some((person) => person.id === profile.uid)) return counselors;
    return [...counselors, profile];
  }, [counselors, profile, trustedIdentity?.agencyId]);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      studentId: "",
      dueDate: format(new Date(), "yyyy-MM-dd"),
      assignedToId: trustedIdentity?.uid ?? "",
      priority: "Medium",
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      title: task?.title ?? "",
      description: task?.description ?? "",
      studentId: task?.studentId ?? "",
      dueDate: task && Number.isFinite(task.dueDate) ? format(new Date(task.dueDate), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      assignedToId: task?.assignedToId ?? (task ? KEEP_CURRENT_ASSIGNEE : trustedIdentity?.uid ?? ""),
      priority: task?.priority ?? "Medium",
    });
  }, [form, open, task, trustedIdentity?.uid]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const [year, month, day] = values.dueDate.split("-").map(Number);
      const dueDate = new Date(year, month - 1, day).getTime();
      if (task) {
        const keepsAssignee = values.assignedToId === KEEP_CURRENT_ASSIGNEE || values.assignedToId === task.assignedToId;
        const assignee = keepsAssignee ? undefined : staffOptions.find((person) => person.id === values.assignedToId);
        if (!keepsAssignee && !assignee) {
          toast({ variant: "destructive", title: "Staff member unavailable", description: "Select an active staff member from your agency." });
          return;
        }
        await updateTask(task.id, buildTaskUpdatePayload({
          title: values.title,
          description: values.description || "",
          dueDate,
          priority: values.priority,
        }, assignee ? { id: assignee.id, displayName: getStaffDisplayName(assignee) } : undefined));
        toast({ title: "Task updated", description: "Changes were saved on this device and queued to sync." });
      } else {
        const assignee = staffOptions.find((person) => person.id === values.assignedToId);
        if (!assignee) {
          toast({ variant: "destructive", title: "Staff member unavailable", description: "Select an active staff member from your agency." });
          return;
        }
        await addTask({
          title: values.title,
          description: values.description || "",
          studentId: values.studentId,
          dueDate,
          assignedTo: getStaffDisplayName(assignee),
          assignedToId: assignee.id,
          priority: values.priority,
        });
        toast({ title: "Task created", description: "Saved on this device and queued to sync." });
      }
      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error(task ? "Failed to update task:" : "Failed to create task:", error);
      toast({
        variant: "destructive",
        title: task ? "Task not updated" : "Task not created",
        description: task ? "Changes could not be saved. Check your access and try again." : "The task could not be saved. Check student access and try again.",
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">{task ? "Edit task" : "Create task"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task title</FormLabel>
                  <FormControl>
                    <Input placeholder="Follow up on visa application" {...field} className="h-11" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {!task && <FormField
              control={form.control}
              name="studentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student</FormLabel>
            <Select onValueChange={field.onChange} value={field.value} disabled={studentsLoading || students.length === 0}>
                    <FormControl>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder={studentsLoading ? "Loading students…" : "Select a student"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {students.map(student => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {students.length === 0 && !studentsLoading && <p className="text-sm text-muted-foreground">No student records are available to assign this task to.</p>}
                  <FormMessage />
                </FormItem>
              )}
            />}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Add useful context for the assignee" rows={3} maxLength={5000} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} className="h-11" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High" className="text-red-600">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="assignedToId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assign to agency staff</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={staffLoading || staffOptions.length === 0}>
                    <FormControl>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder={staffLoading ? "Loading staff…" : "Select a staff member"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {task?.assignedToId && !staffOptions.some((person) => person.id === task.assignedToId) && <SelectItem value={task.assignedToId}>{task.assignedTo} (current)</SelectItem>}
                      {task && !task.assignedToId && <SelectItem value={KEEP_CURRENT_ASSIGNEE}>{task.assignedTo} (current)</SelectItem>}
                      {staffOptions.map((person) => (
                        <SelectItem key={person.id} value={person.id}>{getStaffDisplayName(person)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {staffOptions.length === 0 && !staffLoading && <p className="text-sm text-muted-foreground">No active agency staff are available.</p>}
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting || (!task && (studentsLoading || staffLoading || students.length === 0 || staffOptions.length === 0))}>
                {task ? "Save changes" : "Create task"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
