
"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  ShieldCheck, 
  Building2, 
  MapPin, 
  Globe, 
  Phone, 
  Mail, 
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  History,
  Loader2,
  Trash2,
  Save,
  Tag
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { schoolDiscoveryService } from "@/services/firebase/schoolDiscoveryService";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SchoolReviewDrawerProps {
  school: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefresh: () => void;
}

/**
 * Institutional Audit & Ingestion Terminal
 */
export function SchoolReviewDrawer({ school, open, onOpenChange, onRefresh }: SchoolReviewDrawerProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (school) {
      setFormData({ ...school });
    }
  }, [school]);

  const handleIngest = async () => {
    if (!profile || !formData) return;
    setLoading(true);
    try {
      await schoolDiscoveryService.ingestSchool(formData, profile.uid);
      toast({
        title: "Record Authorized",
        description: `${formData.name} has been synchronized with the SIS registry.`,
      });
      onRefresh();
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Ingestion Error",
        description: "Protocol failure while committing institutional record.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!formData) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[600px] overflow-y-auto bg-background p-0 border-l border-border/50 shadow-2xl">
        <div className="h-1.5 bg-primary w-full"></div>
        
        <div className="p-8 space-y-8">
          <SheetHeader className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <SheetTitle className="text-2xl font-black tracking-tighter uppercase text-slate-900 leading-none">
                  Institutional Audit
                </SheetTitle>
                <SheetDescription className="text-[10px] font-bold uppercase tracking-widest mt-2">
                  Reviewing discovered Profile for {formData.name}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          {formData.isDuplicate && (
            <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-4 animate-in zoom-in-95">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
              <div>
                <p className="text-[10px] font-black uppercase text-amber-900">Duplicate Record Detected</p>
                <p className="text-[11px] font-bold text-amber-700 uppercase mt-1 leading-relaxed">
                  The registry identifies a similarity match: "{formData.matchReason}". Saving this record will create a linked Profile.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Legal Name</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="font-bold border-slate-200" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Institution Type</Label>
                <Input value={formData.type} className="uppercase text-[10px] font-black border-slate-200" readOnly />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">City</Label>
                <Input value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} className="font-bold text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">State</Label>
                <Input value={formData.state} onChange={(e) => setFormData({...formData, state: e.target.value})} className="font-bold text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Country</Label>
                <Input value={formData.country} onChange={(e) => setFormData({...formData, country: e.target.value})} className="font-bold text-xs" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Official Website</Label>
              <div className="relative">
                <Input value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})} className="font-mono text-[11px] pr-10" />
                <a href={formData.website} target="_blank" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary hover:scale-110 transition-transform">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Support Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <Input value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="pl-10 font-bold text-xs" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Direct Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="pl-10 font-bold text-xs" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Intake Status (Intelligence Result)</Label>
              <div className="flex gap-2">
                {['accepting', 'not_accepting', 'unknown', 'needs_review'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFormData({...formData, intakeStatus: status})}
                    className={cn(
                      "flex-1 py-2 text-[8px] font-black uppercase rounded-lg border transition-all",
                      formData.intakeStatus === status 
                        ? "bg-primary border-primary text-white shadow-lg" 
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    )}
                  >
                    {status.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b pb-2 flex items-center gap-2">
                <History className="w-3.5 h-3.5" />
                Intake Evidence Sequence
              </h4>
              <div className="space-y-3">
                {formData.intakeEvidence?.map((evidence: any, idx: number) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-900 text-slate-300 font-mono text-[10px] leading-relaxed relative">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-primary font-black uppercase text-[8px] tracking-widest">{evidence.sourceTitle}</span>
                      <span className="text-slate-500 text-[8px]">CHECKED_AT: {new Date(evidence.checkedAt).toLocaleDateString()}</span>
                    </div>
                    <p className="italic">"{evidence.excerpt}"</p>
                    <a href={evidence.sourceUrl} target="_blank" className="block mt-2 text-slate-500 hover:text-white underline truncate">
                      {evidence.sourceUrl}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tags / Taxonomy</Label>
              <div className="flex flex-wrap gap-2">
                {formData.tags?.map((tag: string) => (
                  <Badge key={tag} className="bg-slate-100 text-slate-600 border-none text-[8px] font-black uppercase">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-8 grid grid-cols-2 gap-4">
            <Button 
              variant="outline" 
              className="h-14 font-black uppercase tracking-widest text-[10px] border-slate-200"
              onClick={() => onOpenChange(false)}
            >
              Discard Record
            </Button>
            <Button 
              className="h-14 font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90"
              disabled={loading}
              onClick={handleIngest}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ShieldCheck className="w-4 h-4 mr-2" /> Authorize Ingestion</>}
            </Button>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t text-center">
          <p className="text-[8px] font-black uppercase text-slate-400 tracking-[0.4em]">basechan crm SIS Registry Security Active</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
