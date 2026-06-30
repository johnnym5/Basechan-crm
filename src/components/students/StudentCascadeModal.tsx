"use client";

import { useState, useEffect } from "react";
import { Student, Lead } from "@/lib/types";
import { 
  X, ChevronLeft, ChevronRight, Edit, Trash2, Mail, Phone, 
  Building2, MapPin, Target, WalletCards, Activity as PulseIcon, Globe,
  Calendar, LayoutGrid
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn, formatDateSafe } from "@/lib/utils";

import { StudentTimeline } from "@/components/students/StudentTimeline";
import { StudentNotes } from "@/components/students/StudentNotes";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentTasks } from "@/components/students/StudentTasks";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentApplications } from "@/components/students/StudentApplications";
import { DocumentChecklist } from "@/components/students/DocumentChecklist";
import { TrackingHub } from "@/components/students/TrackingHub";
import { useActivities } from "@/hooks/useActivities";
import { useAuth } from "@/context/AuthContext";

interface StudentCascadeModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | Lead | null;
  type: 'student' | 'lead';
  onEditProfile: (item: Student | Lead) => void;
  onDelete?: (item: Student | Lead) => void;
}

const STUDENT_TABS = [
  { id: 'overview', label: 'Metadata' },
  { id: 'access_control', label: 'Access Control' },
  { id: 'applications', label: 'Applications' },
  { id: 'documents', label: 'Vault' },
  { id: 'notes', label: 'Notes' },
  { id: 'tasks', label: 'Directives' },
  { id: 'chat', label: 'Messaging' },
  { id: 'timeline', label: 'History' }
];

const LEAD_TABS = [
  { id: 'overview', label: 'Metadata' }
];

export function StudentCascadeModal({ isOpen, onClose, student, type, onEditProfile, onDelete }: StudentCascadeModalProps) {
  const [tabIndex, setTabIndex] = useState(0);
  const { profile } = useAuth();
  const agencyId = profile?.agencyId || 'default';

  const tabs = type === 'student' ? STUDENT_TABS : LEAD_TABS;

  // Update current index when opening
  useEffect(() => {
    if (isOpen) {
      setTabIndex(0);
    }
  }, [isOpen]);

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
  }, [isOpen, tabIndex, tabs.length]);

  const { activities, logActivity } = useActivities(student?.id || "");

  if (!isOpen || !student) return null;

  const handlePrev = () => {
    setTabIndex((prev) => (prev > 0 ? prev - 1 : tabs.length - 1));
  };

  const handleNext = () => {
    setTabIndex((prev) => (prev < tabs.length - 1 ? prev + 1 : 0));
  };

  const getStatusColor = (status: string) => {
    if (['Lead', 'New'].includes(status)) return 'bg-blue-500/20 text-blue-300';
    if (['Contacted', 'Reviewing'].includes(status)) return 'bg-blue-600/20 text-blue-300';
    if (['Applied'].includes(status)) return 'bg-amber-500/20 text-amber-300';
    if (['Accepted', 'Converted'].includes(status)) return 'bg-green-600/20 text-green-300';
    if (['Enrolled'].includes(status)) return 'bg-purple-600/20 text-purple-300';
    return 'bg-slate-500/20 text-slate-300';
  };

  const activeTabId = tabs[tabIndex].id;

  const renderOverview = () => {
    const financialMetrics = type === 'student' ? (() => {
      const s = student as Student;
      const required = s.pofRequired || 0;
      const current = s.pofCurrent || 0;
      const deficit = Math.max(required - current, 0);
      const coverage = required > 0 ? Math.min(Math.round((current / required) * 100), 100) : 0;
      return { required, current, deficit, coverage };
    })() : null;

    return (
      <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
        <div className="flex flex-col items-center text-center mt-2">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-primary/50 flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-primary/20 mb-4 ring-4 ring-white/10">
            {(student.name || "U").slice(0, 2).toUpperCase()}
          </div>
          
          <h2 className="text-2xl font-black uppercase tracking-tight text-white">{student.name}</h2>
          
          <div className="flex gap-2 mt-3">
            <Badge className={cn("font-black uppercase text-[10px] px-3 py-1 border border-white/10 backdrop-blur-md", getStatusColor(student.status || (student as Lead).stage))}>
              {student.status || (student as Lead).stage}
            </Badge>
            <Badge variant="outline" className="font-black uppercase text-[10px] px-3 py-1 bg-white/5 border-white/20 text-white backdrop-blur-md">
              {student.businessModel === 'B2B' ? 'Partner Lead' : 'Direct (B2C)'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
          <div className="bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-300 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[9px] font-black uppercase text-white/50 tracking-widest">Email Address</p>
                <p className="text-sm font-bold text-white truncate">{student.email || "N/A"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-300 shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[9px] font-black uppercase text-white/50 tracking-widest">Phone Number</p>
                <p className="text-sm font-bold text-white truncate">{student.phone || "N/A"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-300 shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[9px] font-black uppercase text-white/50 tracking-widest">Location</p>
                <p className="text-sm font-bold text-white truncate">{student.country || "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-300 shrink-0">
                {type === 'student' ? <Building2 className="w-4 h-4" /> : <Target className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[9px] font-black uppercase text-white/50 tracking-widest">
                  {type === 'student' ? 'Institution' : 'Study Goal'}
                </p>
                <p className="text-sm font-bold text-white truncate">
                  {type === 'student' ? (student as Student).university || "TBD" : (student as Lead).studyGoal || "N/A"}
                </p>
              </div>
            </div>
            
            {type === 'student' && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-300 shrink-0">
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-[9px] font-black uppercase text-white/50 tracking-widest">Programme</p>
                  <p className="text-sm font-bold text-white truncate">{(student as Student).program || "TBD"}</p>
                </div>
              </div>
            )}

            {type === 'student' && financialMetrics && (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 mt-2">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black uppercase text-white/70">Financial Coverage</span>
                  <span className="text-[9px] font-black text-white">{financialMetrics.coverage}%</span>
                </div>
                <Progress value={financialMetrics.coverage} className="h-1.5 bg-white/10 [&>div]:bg-primary" />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Blurred Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl transition-opacity"
        onClick={onClose}
      />
      
      {/* Navigation Arrows for Tabs */}
      {tabs.length > 1 && (
        <>
          <button 
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            className="absolute left-2 md:left-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-xl border border-white/20 transition-all z-[110]"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            className="absolute right-2 md:right-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-xl border border-white/20 transition-all z-[110]"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Glassmorphic Modal Content */}
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col z-[105] animate-in zoom-in-95 duration-300">
        
        {/* Main Card */}
        <div className="bg-white/10 dark:bg-slate-900/50 backdrop-blur-2xl border border-white/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl flex flex-col h-full overflow-hidden">
          
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-20"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Tab Indicators */}
          {tabs.length > 1 && (
            <div className="flex justify-center gap-2 mb-6">
              {tabs.map((tab, idx) => (
                <button
                  key={tab.id}
                  onClick={() => setTabIndex(idx)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all",
                    tabIndex === idx 
                      ? "bg-white text-slate-900 shadow-md scale-105" 
                      : "bg-white/10 text-white/60 hover:bg-white/20"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Dynamic Content Area */}
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {activeTabId === 'overview' && renderOverview()}
            <div className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-4 sm:p-6 mt-4 shadow-inner">
              {activeTabId === 'access_control' && type === 'student' && (
                <TrackingHub studentId={student.id} agencyId={agencyId} />
              )}
              {activeTabId === 'applications' && <StudentApplications student={student} />}
              {activeTabId === 'documents' && (
                <div className="space-y-6">
                  <DocumentChecklist studentName={student.name} />
                  <StudentDocuments studentId={student.id} />
                </div>
              )}
              {activeTabId === 'notes' && <StudentNotes studentId={student.id} />}
              {activeTabId === 'tasks' && <StudentTasks studentId={student.id} />}
              {activeTabId === 'chat' && <StudentChat studentId={student.id} />}
              {activeTabId === 'timeline' && (
                <StudentTimeline 
                  activities={activities} 
                  onLogActivity={(type, title, description) => logActivity({ studentId: student.id, type, title, description })} 
                />
              )}
            </div>
          </div>

          <div className="flex gap-3 mt-6 pt-4 border-t border-white/10 shrink-0">
            <Button 
              className="flex-1 h-12 font-black uppercase tracking-widest gap-2 bg-white text-slate-900 hover:bg-slate-100 shadow-lg"
              onClick={() => onEditProfile(student)}
            >
              <Edit className="w-4 h-4" /> Edit Profile
            </Button>
            {onDelete && (
              <Button 
                variant="outline"
                className="h-12 w-12 shrink-0 border-red-500/30 text-red-400 bg-red-500/10 hover:bg-red-500/20"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this record?')) {
                    onDelete(student);
                    onClose();
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
