"use client";

import { useState, useEffect } from "react";
import { Student, Lead } from "@/lib/types";
import { X, ChevronLeft, ChevronRight, User, Mail, Phone, Building2, MapPin, Target, Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StudentCascadeModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: (Student | Lead)[];
  initialIndex: number;
  type: 'student' | 'lead';
  onViewProfile: (item: Student | Lead) => void;
  onDelete?: (item: Student | Lead) => void;
}

export function StudentCascadeModal({ isOpen, onClose, items, initialIndex, type, onViewProfile, onDelete }: StudentCascadeModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  // Update current index if initialIndex changes
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentIndex, items.length]);

  if (!isOpen || items.length === 0) return null;

  const item = items[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
  };

  const getStatusColor = (status: string) => {
    if (['Lead', 'New'].includes(status)) return 'bg-blue-500 text-white';
    if (['Contacted', 'Reviewing'].includes(status)) return 'bg-blue-600 text-white';
    if (['Applied'].includes(status)) return 'bg-amber-500 text-white';
    if (['Accepted', 'Converted'].includes(status)) return 'bg-green-600 text-white';
    if (['Enrolled'].includes(status)) return 'bg-purple-600 text-white';
    return 'bg-slate-500 text-white';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Blurred Backdrop - 25% blur effect roughly equals backdrop-blur-sm or md */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Navigation Arrows */}
      <button 
        onClick={(e) => { e.stopPropagation(); handlePrev(); }}
        className="absolute left-4 md:left-12 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-xl border border-white/20 transition-all z-[60]"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button 
        onClick={(e) => { e.stopPropagation(); handleNext(); }}
        className="absolute right-4 md:right-12 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-xl border border-white/20 transition-all z-[60]"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Glassmorphic Modal Content */}
      <div className="relative w-full max-w-lg z-50 animate-in zoom-in-95 duration-200">
        
        {/* Decorative stacked cards behind */}
        <div className="absolute top-4 -inset-x-4 h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] -z-20 transform scale-90 translate-y-8 opacity-50" />
        <div className="absolute top-2 -inset-x-2 h-full bg-white/10 backdrop-blur-xl border border-white/10 rounded-[2rem] -z-10 transform scale-95 translate-y-4 opacity-75" />

        {/* Main Card */}
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 rounded-[2rem] p-8 shadow-2xl overflow-hidden relative">
          
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center text-center mt-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-primary/50 flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-primary/20 mb-6">
              {(item.name || "U").slice(0, 2).toUpperCase()}
            </div>
            
            <h2 className="text-2xl font-black uppercase tracking-tight text-foreground">{item.name}</h2>
            
            <div className="flex gap-2 mt-3">
              <Badge className={cn("font-black uppercase text-[10px] px-3 py-1 border-none", getStatusColor(item.status || (item as Lead).stage))}>
                {item.status || (item as Lead).stage}
              </Badge>
              <Badge variant="outline" className="font-black uppercase text-[10px] px-3 py-1 bg-background/50 border-foreground/10">
                {item.businessModel === 'B2B' ? 'Partner Lead' : 'Direct (B2C)'}
              </Badge>
            </div>
          </div>

          <div className="mt-8 space-y-4 bg-background/40 p-6 rounded-2xl border border-border/50">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[10px] font-black uppercase text-muted-foreground">Email Address</p>
                <p className="text-sm font-bold truncate">{item.email || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-600 shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[10px] font-black uppercase text-muted-foreground">Phone Number</p>
                <p className="text-sm font-bold truncate">{item.phone || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-600 shrink-0">
                {type === 'student' ? <Building2 className="w-4 h-4" /> : <Target className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[10px] font-black uppercase text-muted-foreground">
                  {type === 'student' ? 'Institution' : 'Study Goal'}
                </p>
                <p className="text-sm font-bold truncate">
                  {type === 'student' ? (item as Student).university || "TBD" : (item as Lead).studyGoal || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[10px] font-black uppercase text-muted-foreground">Location</p>
                <p className="text-sm font-bold truncate">{item.country || "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <Button 
              className="flex-1 h-12 font-black uppercase tracking-widest gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg"
              onClick={() => onViewProfile(item)}
            >
              <Eye className="w-4 h-4" /> Open Full Profile
            </Button>
            {onDelete && (
              <Button 
                variant="outline"
                className="h-12 w-12 shrink-0 border-destructive/20 text-destructive hover:bg-destructive/10"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this record?')) {
                    onDelete(item);
                    onClose();
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>

          <div className="mt-6 text-center">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Card {currentIndex + 1} of {items.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
