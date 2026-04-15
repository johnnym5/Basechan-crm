
"use client";

import { useState } from "react";
import { useLeads } from "@/hooks/useLeads";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  ChevronRight, 
  MessageSquare, 
  FileText,
  HelpCircle,
  Undo2,
  Loader2
} from "lucide-react";

/**
 * High-Fidelity Application Portal
 * Multi-stage onboarding flow for Lead Capture.
 */
export default function ApplyPage() {
  const { addLead } = useLeads();
  const { toast } = useToast();
  
  // State Management
  const [stage, setStage] = useState<1 | 2 | 'inquiry' | 'apply'>(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State (Simplified for direct capture)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    studyGoal: "",
    source: "Public Portal",
    details: "",
    accompaniedBy: "Alone",
    degreeLevel: "Masters",
    passportStatus: "No",
    helpType: "Study"
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
        studyGoal: formData.studyGoal,
        source: `Web Portal (${stage === 'inquiry' ? 'Inquiry' : 'Application'})`,
        stage: 'New',
        notes: `
          Help Type: ${formData.helpType}
          Accompanied: ${formData.accompaniedBy}
          Degree: ${formData.degreeLevel}
          Passport: ${formData.passportStatus}
          Query: ${formData.details}
        `.trim()
      });
      
      setIsSubmitted(true);
      toast({
        title: "Transmission Complete",
        description: "Your data has been synchronized with our admissions team.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Transmission Error",
        description: "The connection to our terminal was interrupted. Please retry.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-500">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-[#00288e] uppercase">Record Initialized</h1>
        <p className="text-slate-500 mt-4 max-w-md font-medium leading-relaxed">
          Thank you for choosing Basechan International. Your details have been ingested into our primary recruitment queue. An authorized counselor will contact you shortly via the provided channels.
        </p>
        <button 
          onClick={() => window.location.href = '/'}
          className="mt-8 px-8 py-4 bg-[#00288e] text-white rounded-xl font-bold uppercase tracking-widest shadow-xl hover:bg-[#1e40af] transition-all"
        >
          Return to Portal
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-sans text-[#0b1c30]">
      {/* Dynamic Font and Style Injection */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
        
        .font-headline { font-family: 'Plus Jakarta Sans', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        .ambient-shadow { box-shadow: 0px 20px 40px rgba(11, 28, 48, 0.06); }
        .glass-header { 
          background: rgba(248, 249, 255, 0.8); 
          backdrop-filter: blur(24px); 
          border-bottom: 1px solid rgba(221, 225, 255, 0.2); 
        }
      `}</style>

      {/* Header */}
      <header className="sticky top-0 z-50 glass-header px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-8 bg-[#00288e] text-white rounded-lg flex items-center justify-center">
            <CheckCircle2 className="size-5" />
          </div>
          <span className="font-headline font-bold text-lg tracking-tight text-[#00288e]">Basechan CRM</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest">
            <span className="size-2 rounded-full bg-[#0058be] animate-pulse"></span>
            Onboarding Active
          </div>
        </div>
        <button className="text-[#00288e] font-bold text-sm hover:underline">Support Node</button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 md:py-16">
        {/* Progress Tracker */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-headline font-semibold text-slate-500">
              Step <span id="current-step-label">{stage === 'inquiry' || stage === 'apply' ? 3 : stage}</span> of 3
            </h3>
            <span className="text-sm text-[#0058be] font-bold uppercase tracking-widest">
              {stage === 1 ? 'Welcome' : stage === 2 ? 'Selection' : 'Data Entry'}
            </span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#00288e] transition-all duration-500 ease-in-out" 
              style={{ width: stage === 1 ? '33%' : stage === 2 ? '66%' : '100%' }}
            />
          </div>
        </div>

        <div className="relative min-h-[600px]">
          {/* Stage 1: Welcome */}
          {stage === 1 && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-8 text-left">
                  <h1 className="font-headline text-5xl md:text-6xl font-extrabold text-[#00288e] leading-tight tracking-tight">
                    Your Global <span className="text-[#0058be] italic">Ambition</span>, Managed.
                  </h1>
                  <p className="text-slate-500 text-lg leading-relaxed max-w-md font-medium">
                    Welcome to Basechan International. We help students move from interest to action with elite admissions support and personalized roadmaps.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <button 
                      onClick={() => setStage(2)}
                      className="px-10 py-4 bg-gradient-to-br from-[#00288e] to-[#1e40af] text-white rounded-xl font-bold text-lg shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                    >
                      Begin Onboarding <ArrowRight className="w-5 h-5" />
                    </button>
                    <button className="px-10 py-4 bg-slate-100 text-[#00288e] rounded-xl font-bold text-lg hover:bg-slate-200 transition-colors">
                      Learn More
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <div className="absolute -top-4 -left-4 w-24 h-24 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70"></div>
                  <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-indigo-100 rounded-full mix-blend-multiply filter blur-xl opacity-70"></div>
                  <div className="relative rounded-2xl overflow-hidden ambient-shadow h-[500px]">
                    <img 
                      src="https://picsum.photos/seed/edu/800/1000" 
                      alt="Education" 
                      className="w-full h-full object-cover grayscale-[20%]"
                      data-ai-hint="university campus"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#00288e]/40 to-transparent"></div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Stage 2: Selection */}
          {stage === 2 && (
            <section className="animate-in fade-in zoom-in-95 duration-500 text-center">
              <div className="max-w-2xl mx-auto mb-12">
                <h2 className="font-headline text-3xl md:text-4xl font-black text-[#0b1c30] mb-4 uppercase tracking-tighter">How can we help you?</h2>
                <p className="text-slate-500 font-medium">Select the path that matches your current goal. We'll tailor the next steps to your specific needs.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <button 
                  onClick={() => setStage('inquiry')}
                  className="group flex flex-col text-left bg-white rounded-2xl p-8 ambient-shadow border-2 border-transparent hover:border-[#0058be] transition-all"
                >
                  <div className="size-16 rounded-xl bg-slate-50 text-[#0058be] flex items-center justify-center mb-6 group-hover:bg-[#0058be] group-hover:text-white transition-colors">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <h3 className="font-headline text-2xl font-bold text-[#00288e] mb-3">General Inquiry</h3>
                  <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-medium">Ask questions, get guidance, and explore academic options before committing to an application.</p>
                  <div className="flex items-center text-[#0058be] font-bold group-hover:gap-3 transition-all">
                    <span>Initiate Contact</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </button>

                <button 
                  onClick={() => setStage('apply')}
                  className="group flex flex-col text-left bg-white rounded-2xl p-8 ambient-shadow border-2 border-transparent hover:border-[#00288e] transition-all"
                >
                  <div className="size-16 rounded-xl bg-slate-50 text-[#00288e] flex items-center justify-center mb-6 group-hover:bg-[#00288e] group-hover:text-white transition-colors">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="font-headline text-2xl font-bold text-[#00288e] mb-3">Apply Now</h3>
                  <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-medium">Start a formal application, submit personal details, and choose your university preferences.</p>
                  <div className="flex items-center text-[#00288e] font-bold group-hover:gap-3 transition-all">
                    <span>Launch Protocol</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </button>
              </div>
              <button onClick={() => setStage(1)} className="mt-12 text-slate-400 font-bold uppercase text-[10px] tracking-widest hover:text-[#00288e] flex items-center gap-2 mx-auto">
                <Undo2 className="w-3.5 h-3.5" /> Back to Start
              </button>
            </section>
          )}

          {/* Stage 3: Forms */}
          {(stage === 'inquiry' || stage === 'apply') && (
            <section className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                  <button 
                    onClick={() => setStage(2)}
                    className="size-10 rounded-full flex items-center justify-center bg-white shadow-sm hover:bg-slate-50 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-[#00288e]" />
                  </button>
                  <h2 className="font-headline text-2xl font-black text-[#00288e] uppercase tracking-tighter">
                    {stage === 'inquiry' ? 'Clinical Inquiry' : 'Formal Admission Sequence'}
                  </h2>
                </div>

                <div className={cn(
                  "bg-white rounded-3xl p-8 md:p-12 ambient-shadow border-t-8",
                  stage === 'inquiry' ? "border-[#0058be]" : "border-[#00288e]"
                )}>
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Section Header */}
                    <div className="md:col-span-2 lg:col-span-3 pb-2 border-b border-slate-100">
                      <h4 className="font-headline font-black text-[#00288e] uppercase text-xs tracking-widest">Personal Identification</h4>
                    </div>

                    <div className="lg:col-span-1 space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Full Legal Name</label>
                      <input 
                        name="name" required
                        className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="John Doe" 
                        value={formData.name} onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Phone Contact</label>
                      <input 
                        name="phone" required
                        className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="+234..." 
                        value={formData.phone} onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Authorized Email</label>
                      <input 
                        name="email" required type="email"
                        className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="john@domain.com" 
                        value={formData.email} onChange={handleInputChange}
                      />
                    </div>

                    {/* Logistics Section */}
                    <div className="md:col-span-2 lg:col-span-3 pb-2 pt-4 border-b border-slate-100">
                      <h4 className="font-headline font-black text-[#00288e] uppercase text-xs tracking-widest">Preferences & Academic Path</h4>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Primary Objective</label>
                      <div className="flex gap-2 p-1.5 bg-slate-100 rounded-xl">
                        <button 
                          type="button"
                          onClick={() => handleToggle('helpType', 'Study')}
                          className={cn(
                            "flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all",
                            formData.helpType === 'Study' ? "bg-white text-[#00288e] shadow-sm" : "text-slate-400"
                          )}
                        >Study</button>
                        <button 
                          type="button"
                          onClick={() => handleToggle('helpType', 'Travel')}
                          className={cn(
                            "flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all",
                            formData.helpType === 'Travel' ? "bg-white text-[#00288e] shadow-sm" : "text-slate-400"
                          )}
                        >Travel</button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Accompanied By</label>
                      <select 
                        name="accompaniedBy"
                        className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-[#00288e] font-bold text-sm"
                        value={formData.accompaniedBy} onChange={handleInputChange}
                      >
                        <option>Alone</option>
                        <option>Spouse</option>
                        <option>Spouse & Children</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Country</label>
                      <input 
                        name="country" required
                        className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="e.g. United Kingdom" 
                        value={formData.country} onChange={handleInputChange}
                      />
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Major Field / Study Goal</label>
                      <input 
                        name="studyGoal" required
                        className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="e.g. MSc Data Science" 
                        value={formData.studyGoal} onChange={handleInputChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Degree</label>
                      <select 
                        name="degreeLevel"
                        className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-[#00288e] font-bold text-sm"
                        value={formData.degreeLevel} onChange={handleInputChange}
                      >
                        <option>Bachelors</option>
                        <option>Masters</option>
                        <option>Postgraduate</option>
                        <option>PhD</option>
                        <option>Diploma</option>
                      </select>
                    </div>

                    {/* Status Checks */}
                    <div className="md:col-span-2 lg:col-span-3">
                      <div className="flex items-center gap-4 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="size-12 rounded-xl bg-white flex items-center justify-center text-[#00288e] shadow-sm">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div className="flex-grow">
                          <p className="font-black text-xs uppercase tracking-widest text-[#00288e]">Passport Status</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Do you hold a valid international passport?</p>
                        </div>
                        <div className="flex gap-6">
                          <label className="flex items-center gap-3 cursor-pointer group">
                            <input 
                              type="radio" name="passportStatus" value="Yes" 
                              checked={formData.passportStatus === 'Yes'} onChange={handleInputChange}
                              className="size-5 text-[#00288e] focus:ring-[#00288e]" 
                            />
                            <span className="text-sm font-black uppercase text-slate-600 group-hover:text-[#00288e]">Yes</span>
                          </label>
                          <label className="flex items-center gap-3 cursor-pointer group">
                            <input 
                              type="radio" name="passportStatus" value="No" 
                              checked={formData.passportStatus === 'No'} onChange={handleInputChange}
                              className="size-5 text-[#00288e] focus:ring-[#00288e]" 
                            />
                            <span className="text-sm font-black uppercase text-slate-600 group-hover:text-[#00288e]">No</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 lg:col-span-3 pt-6">
                      <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-5 bg-gradient-to-r from-[#00288e] to-[#1e40af] text-white rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-2xl hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                      >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Transmit Application Profile"}
                      </button>
                      <p className="text-center text-[9px] text-slate-400 font-black uppercase tracking-[0.3em] mt-6 italic">
                        Authorized Onboarding Node • Basechan International CRM v1.0
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="mt-auto py-10 border-t border-slate-100 text-center px-6">
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">
          © 2024 Basechan International. Registered Education & Admissions Node.
        </p>
      </footer>
    </div>
  );
}
