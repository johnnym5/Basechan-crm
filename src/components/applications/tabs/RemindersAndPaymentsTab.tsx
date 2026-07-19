"use client";

import { useState } from "react";
import { CheckCircle2, Clock, CreditCard, ListTodo } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface RemindersAndPaymentsTabProps {
  record: ApplicationDashboardRecord;
}

export function RemindersAndPaymentsTab({ record }: RemindersAndPaymentsTabProps) {
  const [reminders, setReminders] = useState([
    { id: 1, text: "Verify missing SOP document", due: "Today", overdue: true, done: false },
    { id: 2, text: "Check tuition fee payment status", due: "Tomorrow", overdue: false, done: false },
    { id: 3, text: "Send LOA to student", due: "Last week", overdue: false, done: true },
  ]);

  const toggleReminder = (id: number) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, done: !r.done } : r));
  };

  const payments = [
    { name: "Application Fee", amountDue: "$150", amountPaid: "$150", status: "Cleared" },
    { name: "Tuition Deposit", amountDue: "$5,000", amountPaid: "$0", status: "Pending" },
  ];

  return (
    <div className="space-y-6">
      {/* Reminders Section */}
      <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EADDFF] text-[#4F378B]">
            <ListTodo className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Reminders</h3>
            <p className="text-sm text-slate-500">Tasks and follow-ups for this application</p>
          </div>
        </div>

        <div className="space-y-3">
          {reminders.map((reminder) => (
            <div
              key={reminder.id}
              className={cn(
                "flex items-center justify-between rounded-[24px] p-4 transition-colors",
                reminder.done
                  ? "bg-slate-50 opacity-60"
                  : reminder.overdue
                  ? "bg-[#FFF4F3] ring-1 ring-[#F9DEDC]"
                  : "bg-[#F7F2FA] ring-1 ring-[#E7E0EC]"
              )}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleReminder(reminder.id)}
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors",
                    reminder.done
                      ? "border-[#2D6A3E] bg-[#DDEEDC] text-[#2D6A3E]"
                      : "border-slate-300 bg-white"
                  )}
                >
                  {reminder.done && <CheckCircle2 className="h-4 w-4" />}
                </button>
                <span className={cn("text-sm font-medium", reminder.done && "line-through text-slate-500")}>
                  {reminder.text}
                </span>
              </div>
              <Badge
                className={cn(
                  "rounded-full border-0 px-3 py-1 text-xs",
                  reminder.done
                    ? "bg-slate-200 text-slate-600"
                    : reminder.overdue
                    ? "bg-[#F9DEDC] text-[#B3261E]"
                    : "bg-white text-slate-600 ring-1 ring-slate-200"
                )}
              >
                <Clock className="mr-1.5 h-3.5 w-3.5" />
                {reminder.due}
              </Badge>
            </div>
          ))}
        </div>
      </section>

      {/* Payments Section */}
      <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EADDFF] text-[#4F378B]">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Financial Tracking</h3>
            <p className="text-sm text-slate-500">Payments and invoices for this application</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {payments.map((payment, idx) => (
            <div key={idx} className="rounded-[24px] bg-[#F7F2FA] p-5 ring-1 ring-[#E7E0EC]">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold text-slate-950">{payment.name}</p>
                <Badge
                  className={cn(
                    "rounded-full border-0 px-3 py-1",
                    payment.status === "Cleared"
                      ? "bg-[#DDEEDC] text-[#2D6A3E]"
                      : "bg-[#FFF8E6] text-[#725B00]"
                  )}
                >
                  {payment.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="text-slate-500">
                  Amount Due: <span className="font-medium text-slate-900">{payment.amountDue}</span>
                </div>
                <div className="text-slate-500">
                  Amount Paid: <span className="font-medium text-slate-900">{payment.amountPaid}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
