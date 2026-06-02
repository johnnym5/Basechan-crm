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
} from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "@/components/ui/input";

/**
 * Public Interest & Lead Ingestion Form
 * Fixed: Missing Input component import.
 */
function ApplyPageContent() {
  const { addLead } = useLeads();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const logoData = PlaceHolderImages.find(img => img.id === 'app-logo');
  const heroData = PlaceHolderImages.find(img => img.id === 'login-hero');
  
  const urlSource = searchParams.get('source') || "Social Media";
  const [stage, setStage] = useState<1 | 2 | 'inquiry' | 'apply'>(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", country: "", studyGoal: "", details: "",
    type: "Study", accompaniedBy: "Individual", degreeLevel: "Masters",
    passportStatus: "No", englishProficiency: "IELTS/TOEFL Taken",
    academicBackground: "", universityPreference: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addLead({
        name: formData.name, 
        email: formData.email, 
        phone: formData.phone,
        country: formData.country, 
        studyGoal: formData.studyGoal || (stage === 'inquiry' ? "General Inquiry" : "Formal Application"),
        source: urlSource, 
        stage: "New",
        businessModel: "B2C",
        notes: `Category: ${formData.type} | Intake: ${formData.degreeLevel} | Source: ${urlSource}`
      });
      setIsSubmitted(true);
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Submission Fault", 
        description: "Problem transmitting information to the registry." 
      });
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-[#00288e] uppercase">Received</h1>
        <p className="text-slate-500 mt-4 max-w-md font-medium">Thank you for choosing basechan crm. A counselor will contact you shortly.</p>
        <button 
          onClick={() => window.location.href = '/'} 
          className="mt-8 px-10 py-4 bg-[#00288e] text-white rounded-xl font-bold uppercase tracking-widest shadow-xl hover:bg-[#001d66] transition-colors"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-sans text-[#0b1c30]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="shrink-0 w-8 h-8 flex items-center justify-center">
            {logoData && (
              <Image src={logoData.imageUrl} alt="Logo" width={32} height={32} className="object-contain" data-ai-hint={logoData.imageHint} />
            )}
          </div>
          <span className="font-bold text-lg tracking-tight text-[#00288e] uppercase">basechan crm</span>
        </div>
        <button className="text-[#00288e] font-bold text-sm hover:underline">Support</button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 md:py-16">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-500 uppercase text-[10px] tracking-widest">Step {stage === 'inquiry' || stage === 'apply' ? 3 : stage} of 3</h3>
          </div>
          <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#00288e] transition-all duration-500" 
              style={{ width: stage === 1 ? '33%' : stage === 2 ? '66%' : '100%' }} 
            />
          </div>
        </div>

        {stage === 1 && (
          <section className="animate-in fade-in slide-in-from-bottom-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <h1 className="text-5xl md:text-6xl font-extrabold text-[#00288e] leading-tight tracking-tight uppercase">Your Global Ambition, Managed.</h1>
                <p className="text-slate-500 text-lg leading-relaxed max-w-md font-medium">Welcome to basechan crm. We help students move from interest to action with authorized guidance.</p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button 
                    onClick={() => setStage(2)} 
                    className="px-10 py-4 bg-[#00288e] text-white rounded-xl font-bold text-lg shadow-2xl hover:scale-[1.02] transition-transform"
                  >
                    Get Started
                  </button>
                </div>
              </div>
              <div className="relative rounded-2xl overflow-hidden h-[500px] shadow-2xl border border-white">
                {heroData && (
                  <Image src={heroData.imageUrl} alt="Education" fill className="object-cover" data-ai-hint={heroData.imageHint} />
                )}
              </div>
            </div>
          </section>
        )}

        {stage === 2 && (
          <section className="animate-in fade-in zoom-in-95 text-center">
            <h2 className="text-3xl md:text-4xl font-black text-[#0b1c30] mb-12 uppercase tracking-tighter">How can we help you?</h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <button onClick={() => setStage('inquiry')} className="group flex flex-col text-left bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:border-[#0058be] hover:shadow-xl transition-all">
                <div className="size-16 rounded-xl bg-slate-50 text-[#0058be] flex items-center justify-center mb-6 group-hover:bg-[#0058be] group-hover:text-white transition-colors"><MessageSquare className="w-8 h-8" /></div>
                <h3 className="text-2xl font-bold text-[#00288e] mb-3 uppercase">General Inquiry</h3>
                <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-medium">Ask questions, get authorized guidance, and explore academic options.</p>
                <div className="flex items-center text-[#0058be] font-bold uppercase text-xs tracking-widest">Select Path <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></div>
              </button>
              <button onClick={() => setStage('apply')} className="group flex flex-col text-left bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:border-[#0058be] hover:shadow-xl transition-all">
                <div className="size-16 rounded-xl bg-slate-50 text-[#0058be] flex items-center justify-center mb-6 group-hover:bg-[#0058be] group-hover:text-white transition-colors"><FileText className="w-8 h-8" /></div>
                <h3 className="text-2xl font-bold text-[#00288e] mb-3 uppercase">Formal Application</h3>
                <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-medium">Start a formal admissions path and submit your details to the registry.</p>
                <div className="flex items-center text-[#0058be] font-bold uppercase text-xs tracking-widest">Select Path <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></div>
              </button>
            </div>
          </section>
        )}

        {(stage === 'inquiry' || stage === 'apply') && (
          <section className="animate-in fade-in slide-in-from-right-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-4 mb-8">
                <button 
                  onClick={() => setStage(2)} 
                  className="size-10 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-[#00288e]" />
                </button>
                <h2 className="text-2xl font-black text-[#00288e] uppercase tracking-tight">
                  {stage === 'inquiry' ? 'Guidance Request' : 'Profile Registration'}
                </h2>
              </div>
              <div className="bg-white rounded-2xl p-8 shadow-2xl border-t-4 border-[#00288e]">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2 border-b pb-2">
                    <h4 className="font-black text-[#00288e] uppercase text-xs tracking-widest">Identity Details</h4>
                  </div>
                  <Input 
                    name="name" 
                    required 
                    value={formData.name} 
                    onChange={handleInputChange} 
                    placeholder="Full Legal Name" 
                    className="h-12 font-bold bg-slate-50/50" 
                  />
                  <Input 
                    name="phone" 
                    required 
                    value={formData.phone} 
                    onChange={handleInputChange} 
                    placeholder="Phone Number (e.g. +234)" 
                    className="h-12 font-bold bg-slate-50/50" 
                  />
                  <Input 
                    name="email" 
                    required 
                    type="email" 
                    value={formData.email} 
                    onChange={handleInputChange} 
                    placeholder="Email Address" 
                    className="h-12 font-bold md:col-span-2 bg-slate-50/50" 
                  />
                  
                  <div className="md:col-span-2 border-b pb-2 pt-4">
                    <h4 className="font-black text-[#00288e] uppercase text-xs tracking-widest">Academic Interest</h4>
                  </div>
                  <Input 
                    name="country" 
                    required 
                    value={formData.country} 
                    onChange={handleInputChange} 
                    placeholder="Nationality / Resident Country" 
                    className="h-12 font-bold bg-slate-50/50" 
                  />
                  <Input 
                    name="studyGoal" 
                    value={formData.studyGoal} 
                    onChange={handleInputChange} 
                    placeholder="Target Program (e.g. MSc Data Science)" 
                    className="h-12 font-bold bg-slate-50/50" 
                  />

                  <div className="md:col-span-2 pt-6">
                    <button 
                      type="submit" 
                      disabled={loading} 
                      className="w-full py-4 bg-[#00288e] text-white rounded-xl font-black uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 hover:bg-[#001d66] transition-colors disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Authorize Submission"}
                    </button>
                    <p className="text-center text-[10px] text-slate-400 font-bold uppercase mt-4 tracking-widest">
                      Authorized by basechan crm Data Security Protocol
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
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#f8f9ff]">
        <Loader2 className="w-10 h-10 animate-spin text-[#00288e]" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Restoring Entry Node...</p>
      </div>
    }>
      <ApplyPageContent />
    </Suspense>
  );
}
