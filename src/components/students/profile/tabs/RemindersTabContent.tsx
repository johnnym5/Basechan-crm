"use client";

import { useState } from "react";
import { Plus, Bell, Calendar as CalendarIcon, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { useTasks } from "@/hooks/useTasks";
import { useAuth } from "@/context/AuthContext";

interface RemindersTabContentProps {
  studentId: string;
}

export function RemindersTabContent({ studentId }: RemindersTabContentProps) {
  const { tasks, addTask, loading } = useTasks(studentId);
  const { profile } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const handleSave = async () => {
    if (!title || !date) return;
    
    // Combine date and time to timestamp
    const dateTimeStr = time ? `${date}T${time}` : `${date}T12:00`;
    const dueDate = new Date(dateTimeStr).getTime();

    try {
      await addTask({
        agencyId: profile?.agencyId || "default",
        studentId,
        title,
        description,
        assignedTo: profile?.name || "Unassigned",
        priority: "Medium",
        dueDate,
      });
      setTitle("");
      setDescription("");
      setDate("");
      setTime("");
      setShowForm(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-1 relative min-h-[500px]">
      <div className="flex justify-between items-center mb-6 px-2">
        <h2 className="text-xl font-medium tracking-tight">Reminders</h2>
      </div>

      {showForm && (
        <div className="mb-8 p-6 bg-card rounded-3xl animate-in fade-in slide-in-from-top-4 duration-300 border-none">
          <h3 className="text-lg font-medium mb-4">New Reminder</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 ml-2">Title</label>
              <Input 
                placeholder="e.g. Call student" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-full bg-background border-none h-12 px-6 shadow-sm focus-visible:ring-1 focus-visible:ring-primary/30"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 ml-2">Description</label>
              <Input 
                placeholder="Details about the reminder..." 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-full bg-background border-none h-12 px-6 shadow-sm focus-visible:ring-1 focus-visible:ring-primary/30"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-2">Date</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                  <Input 
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="rounded-full bg-background border-none h-12 pl-12 pr-6 shadow-sm focus-visible:ring-1 focus-visible:ring-primary/30"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-2">Time</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                  <Input 
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="rounded-full bg-background border-none h-12 pl-12 pr-6 shadow-sm focus-visible:ring-1 focus-visible:ring-primary/30"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button 
                variant="ghost" 
                className="rounded-full px-6" 
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} className="rounded-full px-8 shadow-none">
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-slate-500">Loading reminders...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tasks.map((reminder) => (
            <div 
              key={reminder.id} 
              className="p-5 rounded-3xl bg-card hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary/10 rounded-full text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-lg">{reminder.title}</h3>
                    <p className="text-sm text-slate-500 font-medium">
                      {format(new Date(reminder.dueDate), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-slate-600 pl-14">
                {reminder.description}
              </p>
            </div>
          ))}
        </div>
      )}

      {!showForm && (
        <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8">
          <Button 
            size="icon" 
            className="h-16 w-16 rounded-full shadow-lg hover:shadow-xl transition-shadow bg-primary text-primary-foreground"
            onClick={() => setShowForm(true)}
          >
            <Plus className="h-8 w-8" />
          </Button>
        </div>
      )}
    </div>
  );
}
