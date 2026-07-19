"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Calendar, CheckCircle, Clock, Video, Loader2 } from "lucide-react";
import { useStudentPortalStore } from "@/store/useStudentPortalStore";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const sessionTypes = [
  "Initial Consultation",
  "Visa Interview Prep",
  "Course Selection",
];

export function CounsellingTab() {
  const { counselling, selectDateTime, confirmBooking, resetBooking } = useStudentPortalStore();
  const { availableSlots, selectedDate, selectedTime, bookingStatus } = counselling;
  
  const [sessionType, setSessionType] = useState(sessionTypes[0]);
  const [notes, setNotes] = useState("");

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime) return;
    await confirmBooking({
      date: selectedDate,
      time: selectedTime,
      notes
    });
  };

  if (bookingStatus === 'success') {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[32px] bg-[#F7F2FA] p-8 text-center ring-1 ring-[#E7E0EC] animate-in zoom-in-95 duration-500">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#DDEEDC] text-[#2D6A3E]">
          <CheckCircle className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-950">Booking Confirmed</h2>
        <p className="mt-2 text-slate-600 max-w-sm">
          Your <span className="font-semibold">{sessionType}</span> is scheduled for{" "}
          <span className="font-semibold text-slate-900">
            {selectedDate ? format(parseISO(selectedDate), "MMMM d, yyyy") : ""}
          </span>{" "}
          at <span className="font-semibold text-slate-900">{selectedTime}</span>.
        </p>
        <p className="mt-4 text-sm text-slate-500">
          A meeting link will be sent to your email shortly.
        </p>
        <Button 
          onClick={resetBooking}
          variant="outline" 
          className="mt-8 rounded-full bg-white px-8 shadow-sm"
        >
          Book Another Session
        </Button>
      </div>
    );
  }

  // Find the selected slot's times to render them
  const currentSlot = availableSlots.find((slot) => slot.date === selectedDate);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-slate-950">Schedule a session</h2>
        <p className="mt-1 text-sm text-slate-500">Select a time that works best for you.</p>
      </div>

      {/* Session Type */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold tracking-wide text-slate-900">Session Type</h3>
        <div className="flex overflow-x-auto pb-2 scrollbar-hide gap-2">
          {sessionTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSessionType(type)}
              className={cn(
                "whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-colors",
                sessionType === type
                  ? "bg-[#EADDFF] text-[#21005D]"
                  : "bg-[#F7F2FA] text-slate-600 hover:bg-slate-100"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {/* Date Picker (Horizontal) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-semibold tracking-wide text-slate-900">Select Date</h3>
        </div>
        
        <div className="flex overflow-x-auto pb-4 pt-1 px-1 scrollbar-hide gap-3 snap-x">
          {availableSlots.map((slot) => {
            const isSelected = selectedDate === slot.date;
            const dateObj = parseISO(slot.date);
            
            return (
              <button
                key={slot.date}
                onClick={() => selectDateTime(slot.date, null)} // Reset time when changing date
                className={cn(
                  "flex min-w-[72px] snap-center flex-col items-center justify-center rounded-[24px] p-4 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F378B] focus-visible:ring-offset-2",
                  isSelected
                    ? "bg-[#4F378B] text-white shadow-md scale-105"
                    : "bg-[#F7F2FA] text-slate-600 ring-1 ring-[#E7E0EC] hover:bg-[#EADDFF]/50"
                )}
              >
                <span className={cn("text-xs font-medium uppercase", isSelected ? "text-white/80" : "text-slate-500")}>
                  {format(dateObj, "E")}
                </span>
                <span className={cn("mt-1 text-2xl font-bold", isSelected ? "text-white" : "text-slate-900")}>
                  {format(dateObj, "d")}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Time Slots */}
      {selectedDate && currentSlot && (
        <section className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500" />
            <h3 className="text-sm font-semibold tracking-wide text-slate-900">
              Available Times on {format(parseISO(selectedDate), "MMM d")}
            </h3>
          </div>
          
          {currentSlot.times.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {currentSlot.times.map((time) => {
                const isSelected = selectedTime === time;
                return (
                  <button
                    key={time}
                    onClick={() => selectDateTime(selectedDate, time)}
                    className={cn(
                      "rounded-full px-4 py-3 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F378B]",
                      isSelected
                        ? "bg-[#4F378B] text-white shadow-md"
                        : "bg-white text-slate-700 ring-1 ring-slate-200 hover:border-[#4F378B] hover:ring-[#4F378B]"
                    )}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No times available for this date.</p>
          )}
        </section>
      )}

      {/* Booking Form & CTA */}
      {selectedTime && (
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 pt-4 border-t border-slate-100">
          <div className="rounded-[24px] bg-[#F7F2FA] p-5 focus-within:ring-2 focus-within:ring-[#4F378B] transition-shadow">
            <label htmlFor="notes" className="text-sm font-semibold text-slate-900 block mb-2">
              What do you want to discuss? <span className="font-normal text-slate-500">(Optional)</span>
            </label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Provide any context that might help your counselor prepare..."
              className="min-h-[100px] resize-none border-0 border-b-2 border-slate-300 bg-transparent px-0 text-slate-900 placeholder:text-slate-400 focus-visible:border-[#4F378B] focus-visible:ring-0 rounded-none shadow-none"
            />
          </div>

          <div className="flex items-center justify-between rounded-[24px] bg-[#EADDFF] p-4 text-[#21005D]">
            <div className="flex items-center gap-3">
              <Video className="h-5 w-5" />
              <span className="text-sm font-medium">Video call details will be provided</span>
            </div>
            <Button
              onClick={handleBooking}
              disabled={bookingStatus === 'booking'}
              className="rounded-full bg-[#4F378B] px-8 py-6 text-base font-semibold hover:bg-[#4F378B]/90 shadow-md"
            >
              {bookingStatus === 'booking' ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Confirming...
                </>
              ) : (
                "Confirm Appointment"
              )}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
