"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLeads } from "@/hooks/useLeads";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { 
  CheckCircle2, 
  MessageSquare, 
  FileText,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

/**
 * basechan crm Public Interest & Lead Ingestion Form
 * Themed with organization colors: Navy (#0d1e30) and Gold (#cab348).
 */
function ApplyPageContent() {
  const { addLead } = useLeads();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const logoData = PlaceHolderImages.find(img => img.id === 'app-logo');
  const heroData = PlaceHolderImages.find(img => img.id === 'login-hero');
  
  const urlSource = searchParams.get('source') || "Web Direct";
  const [stage, setStage] = useState<1 | 2 | 'inquiry' | 'apply'>(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", country: "", studyGoal: "", 
    category: "STUDY", travelGroup: "Individual", destination: "",
    universityChoice: "", level: "Undergraduate", course: "",
    educationBackground: "", englishTest: "IELTS/TOEFL Taken",
    hasPassport: "no"
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleValueChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const clinicalNotes = `
        Category: ${formData.category}
        Travel Group: ${formData.travelGroup}
        Target Destination: ${formData.destination}
        University Choice: ${formData.universityChoice}
        Study Level: ${formData.level}
        Course: ${formData.course}
        Background: ${formData.educationBackground}
        English Test: ${formData.englishTest}
        Passport Valid: ${formData.hasPassport.toUpperCase()}
      `;

      await addLead({
        name: formData.name, 
        email: formData.email, 
        phone: formData.phone,
        country: formData.country || formData.destination, 
        studyGoal: formData.course || formData.studyGoal || "Academic Application",
        source: urlSource, 
        stage: "New",
        businessModel: "B2C",
        notes: clinicalNotes.trim()
      });
      setIsSubmitted(true);
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Transmission Fault", 
        description: "Problem transmitting Profile to the registry." 
      });
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#f9fafb] flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in-95">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-[#0d1e30] uppercase">Transmission Successful</h1>
        <p className="text-slate-500 mt-4 max-w-md font-medium uppercase text-xs tracking-widest leading-relaxed">
          Thank you for choosing basechan crm. Your Profile has been registered. A counselor will contact you shortly.
        </p>
        <button 
          onClick={() => window.location.href = '/'} 
          className="mt-8 px-10 py-4 bg-[#0d1e30] text-white rounded-xl font-black uppercase tracking-widest shadow-xl hover:bg-black transition-all hover:scale-105"
        >
          Return to Hub
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9fafb] font-sans text-[#0d1e30]">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="shrink-0 w-8 h-8 flex items-center justify-center">
            {logoData && (
              <Image src={logoData.imageUrl} alt="Logo" width={32} height={32} className="object-contain" data-ai-hint={logoData.imageHint} />
            )}
          </div>
          <span className="font-black text-lg tracking-tighter text-[#0d1e30] uppercase">basechan crm</span>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <div className="size-2 rounded-full bg-[#cab348] animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Online</span>
        </div>
        <a href="mailto:support@basechan.com" className="text-[#0d1e30] font-black uppercase text-[10px] tracking-widest hover:underline">Support</a>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 md:py-16">
        {stage === 1 && (
          <section className="animate-in fade-in slide-in-from-bottom-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <h1 className="text-5xl md:text-6xl font-black text-[#0d1e30] leading-tight tracking-tighter uppercase">Your Academic Ambition, Managed.</h1>
                <p className="text-slate-500 text-lg leading-relaxed max-w-md font-medium uppercase text-xs tracking-widest">Authorized guidance for global education and travel Profiles.</p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button 
                    onClick={() => setStage(2)} 
                    className="px-10 py-4 bg-[#0d1e30] text-white rounded-xl font-black uppercase tracking-widest text-sm shadow-2xl hover:scale-105 transition-transform"
                  >
                    Start Application
                  </button>
                </div>
              </div>
              <div className="relative rounded-3xl overflow-hidden h-[500px] shadow-2xl border-8 border-white">
                {heroData && (
                  <Image src={heroData.imageUrl} alt="Education" fill className="object-cover" data-ai-hint={heroData.imageHint} />
                )}
              </div>
            </div>
          </section>
        )}

        {stage === 2 && (
          <section className="animate-in fade-in zoom-in-95 text-center">
            <h2 className="text-3xl md:text-4xl font-black text-[#0d1e30] mb-12 uppercase tracking-tighter">Authorized Entry Path</h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <button onClick={() => setStage('inquiry')} className="group flex flex-col text-left bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:border-[#cab348] hover:shadow-2xl transition-all">
                <div className="size-16 rounded-2xl bg-slate-50 text-[#0d1e30] flex items-center justify-center mb-6 group-hover:bg-[#0d1e30] group-hover:text-white transition-colors"><MessageSquare className="w-8 h-8" /></div>
                <h3 className="text-2xl font-black text-[#0d1e30] mb-3 uppercase tracking-tight">General Inquiry</h3>
                <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-bold uppercase text-[10px] tracking-widest">Ask questions and explore academic options with our counselors.</p>
                <div className="flex items-center text-[#0d1e30] font-black uppercase text-[10px] tracking-[0.2em]">Select Path <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></div>
              </button>
              <button onClick={() => setStage('apply')} className="group flex flex-col text-left bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:border-[#cab348] hover:shadow-2xl transition-all">
                <div className="size-16 rounded-2xl bg-slate-50 text-[#0d1e30] flex items-center justify-center mb-6 group-hover:bg-[#0d1e30] group-hover:text-white transition-colors"><FileText className="w-8 h-8" /></div>
                <h3 className="text-2xl font-black text-[#0d1e30] mb-3 uppercase tracking-tight">Formal Application</h3>
                <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-bold uppercase text-[10px] tracking-widest">Initialize a formal admissions path and commit your Profile to the registry.</p>
                <div className="flex items-center text-[#0d1e30] font-black uppercase text-[10px] tracking-[0.2em]">Select Path <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></div>
              </button>
            </div>
          </section>
        )}

        {(stage === 'inquiry' || stage === 'apply') && (
          <section className="animate-in fade-in slide-in-from-right-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setStage(2)} 
                    className="size-10 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors border border-slate-100 bg-white"
                  >
                    <ArrowLeft className="w-5 h-5 text-[#0d1e30]" />
                  </button>
                  <h2 className="text-2xl font-black text-[#0d1e30] uppercase tracking-tighter">
                    {stage === 'inquiry' ? 'Guidance Request' : 'Application Profile'}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-green-500" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Encrypted transmission</span>
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-slate-100">
                <form onSubmit={handleSubmit} className="space-y-12">
                  {/* Personal Details */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-black text-[#0d1e30] uppercase tracking-tight border-b-2 border-slate-50 pb-2">Personal Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Full Name</Label>
                        <Input 
                          name="name" 
                          required 
                          value={formData.name} 
                          onChange={handleInputChange} 
                          placeholder="Legal name" 
                          className="h-14 font-bold bg-[#f8faff] border-none rounded-xl" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Phone</Label>
                        <Input 
                          name="phone" 
                          required 
                          value={formData.phone} 
                          onChange={handleInputChange} 
                          placeholder="Contact number" 
                          className="h-14 font-bold bg-[#f8faff] border-none rounded-xl" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Email Address</Label>
                        <Input 
                          name="email" 
                          required 
                          type="email" 
                          value={formData.email} 
                          onChange={handleInputChange} 
                          placeholder="email@example.com" 
                          className="h-14 font-bold bg-[#f8faff] border-none rounded-xl" 
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Preferences */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-black text-[#0d1e30] uppercase tracking-tight border-b-2 border-slate-50 pb-2">Preferences</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Category</Label>
                        <div className="flex bg-[#f8faff] p-1.5 rounded-xl h-14">
                          <button 
                            type="button" 
                            onClick={() => handleValueChange("category", "STUDY")}
                            className={cn(
                              "flex-1 rounded-lg text-[10px] font-black uppercase transition-all",
                              formData.category === "STUDY" ? "bg-white text-[#0d1e30] shadow-md" : "text-slate-400"
                            )}
                          >
                            Study
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleValueChange("category", "TRAVEL")}
                            className={cn(
                              "flex-1 rounded-lg text-[10px] font-black uppercase transition-all",
                              formData.category === "TRAVEL" ? "bg-white text-[#0d1e30] shadow-md" : "text-slate-400"
                            )}
                          >
                            Travel
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Travel Group</Label>
                        <Select onValueChange={(v) => handleValueChange("travelGroup", v)} value={formData.travelGroup}>
                          <SelectTrigger className="h-14 font-bold border-none bg-[#f8faff] rounded-xl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Individual">Individual</SelectItem>
                            <SelectItem value="Family">Family</SelectItem>
                            <SelectItem value="Group">Group</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Destination</Label>
                        <Input 
                          name="destination" 
                          value={formData.destination} 
                          onChange={handleInputChange} 
                          placeholder="e.g. UK, Canada" 
                          className="h-14 font-bold bg-[#f8faff] border-none rounded-xl" 
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">University Choice</Label>
                        <Input 
                          name="universityChoice" 
                          value={formData.universityChoice} 
                          onChange={handleInputChange} 
                          placeholder="Preferred school" 
                          className="h-14 font-bold bg-[#f8faff] border-none rounded-xl" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Level</Label>
                        <Select onValueChange={(v) => handleValueChange("level", v)} value={formData.level}>
                          <SelectTrigger className="h-14 font-bold border-none bg-[#f8faff] rounded-xl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                            <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                            <SelectItem value="PhD">PhD</SelectItem>
                            <SelectItem value="Foundation">Foundation</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Course</Label>
                        <Input 
                          name="course" 
                          value={formData.course} 
                          onChange={handleInputChange} 
                          placeholder="Study area" 
                          className="h-14 font-bold bg-[#f8faff] border-none rounded-xl" 
                        />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Education Background</Label>
                        <Input 
                          name="educationBackground" 
                          value={formData.educationBackground} 
                          onChange={handleInputChange} 
                          placeholder="Previous degree and school" 
                          className="h-14 font-bold bg-[#f8faff] border-none rounded-xl" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">English Test</Label>
                        <Select onValueChange={(v) => handleValueChange("englishTest", v)} value={formData.englishTest}>
                          <SelectTrigger className="h-14 font-bold border-none bg-[#f8faff] rounded-xl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="IELTS/TOEFL Taken">IELTS/TOEFL Taken</SelectItem>
                            <SelectItem value="Not Taken Yet">Not Taken Yet</SelectItem>
                            <SelectItem value="WAEC/NECO Sufficient">WAEC/NECO Sufficient</SelectItem>
                            <SelectItem value="Exempted">Exempted</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Passport Check */}
                  <div className="p-6 md:p-8 rounded-[1.5rem] bg-[#f8faff] border border-slate-50 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="size-14 rounded-2xl bg-white flex items-center justify-center text-[#cab348] shadow-sm border border-slate-100 shrink-0">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-[#0d1e30] uppercase leading-none">Valid Passport</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Do you have a current passport?</p>
                      </div>
                    </div>
                    <RadioGroup 
                      value={formData.hasPassport} 
                      onValueChange={(v) => handleValueChange("hasPassport", v)}
                      className="flex gap-10"
                    >
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="yes" id="p1" className="size-5 border-2 border-[#0d1e30] text-[#0d1e30]" />
                        <Label htmlFor="p1" className="text-sm font-black uppercase tracking-widest cursor-pointer">YES</Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="no" id="p2" className="size-5 border-2 border-[#0d1e30] text-[#0d1e30]" />
                        <Label htmlFor="p2" className="text-sm font-black uppercase tracking-widest cursor-pointer">NO</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="pt-6">
                    <button 
                      type="submit" 
                      disabled={loading} 
                      className="w-full py-6 bg-[#0d1e30] text-white rounded-2xl font-black uppercase tracking-[0.2em] text-lg shadow-2xl flex items-center justify-center gap-3 hover:bg-black transition-all hover:scale-[1.02] disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Send Application"}
                    </button>
                    <p className="text-center text-[9px] text-slate-400 font-black uppercase mt-6 tracking-[0.4em]">
                      Authorized by basechan crm Registry Security Record © 2026
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#f9fafb]">
        <Loader2 className="w-10 h-10 animate-spin text-[#0d1e30]" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Restoring Entry Record...</p>
      </div>
    }>
      <ApplyPageContent />
    </Suspense>
  );
}
