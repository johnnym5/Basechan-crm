"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLeads } from "@/hooks/useLeads";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { processSyncQueue } from "@/lib/sync";
import { 
  CheckCircle2, 
  MessageSquare, 
  FileText,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Undo2,
  Globe,
  ShieldCheck
} from "lucide-react";

/**
 * BSIhub Social Lead Capture Portal
 * Supports source tracking via URL parameters.
 */
function ApplyPageContent() {
  const { addLead } = useLeads();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  
  // Capture source from URL (e.g., ?source=Instagram)
  const urlSource = searchParams.get('source') || "Social Media Portal";
  
  // Navigation State
  const [stage, setStage] = useState<1 | 2 | 'inquiry' | 'apply'>(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    studyGoal: "",
    details: "",
    type: "Study",
    accompaniedBy: "Individual",
    degreeLevel: "Masters",
    passportStatus: "No",
    englishProficiency: "IELTS/TOEFL Taken",
    academicBackground: "",
    universityPreference: ""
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
      // 1. Save Lead to Local Database
      await addLead({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        country: formData.country,
        studyGoal: formData.studyGoal || formData.details.slice(0, 50) || "General Interest",
        source: urlSource,
        stage: "New",
        notes: `
          Path: ${stage === 'inquiry' ? 'Inquiry' : 'Formal Application'}
          Category: ${formData.type}
          Accompanied: ${formData.accompaniedBy}
          Degree Goal: ${formData.degreeLevel}
          University Pref: ${formData.universityPreference}
          Passport: ${formData.passportStatus}
          English: ${formData.englishProficiency}
          Background: ${formData.academicBackground}
          Inquiry Details: ${formData.details}
          Entry Origin: ${urlSource}
        `.trim()
      });
      
      // 2. Trigger Immediate Cloud Sync Pulse
      if (typeof window !== 'undefined' && navigator.onLine) {
        await processSyncQueue();
      }

      setIsSubmitted(true);
      toast({
        title: "Transmission Complete",
        description: "Your record has been successfully initialized in our admissions queue.",
      });
    } catch (error) {
      console.error("Submission error:", error);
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
      <div className="min-h-screen bg-[#f8f9ff] flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-700">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-[#00288e] uppercase">Profile Initialized</h1>
        <p className="text-slate-500 mt-4 max-w-md font-medium leading-relaxed">
          Thank you for choosing Basechan International. Your details have been ingested into our primary recruitment database. An authorized counselor will contact you shortly.
        </p>
        <button 
          onClick={() => window.location.href = '/'}
          className="mt-8 px-10 py-4 bg-[#00288e] text-white rounded-xl font-bold uppercase tracking-widest shadow-xl hover:bg-[#1e40af] transition-all"
        >
          Return to Portal
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-sans text-[#0b1c30]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-8 bg-[#00288e] text-white rounded-lg flex items-center justify-center">
            <CheckCircle2 className="size-5" />
          </div>
          <span className="font-bold text-lg tracking-tight text-[#00288e]">Basechan CRM</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest">
            <span className="size-2 rounded-full bg-[#0058be] animate-pulse"></span>
            Onboarding Node Active
          </div>
        </div>
        <button className="text-[#00288e] font-bold text-sm hover:underline">Support Node</button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 md:py-16">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-500">
              Step <span id="current-step-label">{stage === 'inquiry' || stage === 'apply' ? 3 : stage}</span> of 3
            </h3>
            <span className="text-sm text-[#0058be] font-bold uppercase tracking-widest">
              {stage === 1 ? 'Welcome' : stage === 2 ? 'Selection' : (stage === 'inquiry' ? 'Inquiry' : 'Application')}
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
          {stage === 1 && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                  <h1 className="text-5xl md:text-6xl font-extrabold text-[#00288e] leading-tight tracking-tight">
                    Your Global <span className="text-[#0058be] italic">Ambition</span>, Managed.
                  </h1>
                  <p className="text-slate-500 text-lg leading-relaxed max-w-md font-medium">
                    Welcome to Basechan International. We help students move from interest to action with elite admissions support and personalized roadmaps.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <button 
                      onClick={() => setStage(2)}
                      className="px-10 py-4 bg-gradient-to-br from-[#00288e] to-[#1e40af] text-white rounded-xl font-bold text-lg shadow-2xl hover:scale-[1.02] transition-all"
                    >
                      Begin Onboarding
                    </button>
                    <button className="px-10 py-4 bg-slate-100 text-[#00288e] rounded-xl font-bold text-lg hover:bg-slate-200 transition-colors">
                      Learn More
                    </button>
                  </div>
                </div>
                <div className="relative rounded-2xl overflow-hidden h-[500px] shadow-2xl">
                  <img src="https://picsum.photos/seed/edu/800/1000" alt="Education" className="w-full h-full object-cover" data-ai-hint="university campus" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#00288e]/40 to-transparent"></div>
                </div>
              </div>
            </section>
          )}

          {stage === 2 && (
            <section className="animate-in fade-in zoom-in-95 duration-500 text-center">
              <div className="max-w-2xl mx-auto mb-12">
                <h2 className="text-3xl md:text-4xl font-black text-[#0b1c30] mb-4 uppercase tracking-tighter">How can we help you?</h2>
                <p className="text-slate-500 font-medium">Select the path that matches your current goal. We'll tailor the next steps to your specific needs.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <button 
                  onClick={() => setStage('inquiry')}
                  className="group flex flex-col text-left bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:border-[#0058be] transition-all"
                >
                  <div className="size-16 rounded-xl bg-slate-50 text-[#0058be] flex items-center justify-center mb-6 group-hover:bg-[#0058be] group-hover:text-white transition-colors">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#00288e] mb-3">Inquiry</h3>
                  <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-medium">Ask questions, get guidance, explore options before committing to an application.</p>
                  <div className="flex items-center text-[#0058be] font-bold group-hover:gap-2 transition-all">
                    <span>Get Started</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </button>

                <button 
                  onClick={() => setStage('apply')}
                  className="group flex flex-col text-left bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:border-[#00288e] transition-all"
                >
                  <div className="size-16 rounded-xl bg-slate-50 text-[#00288e] flex items-center justify-center mb-6 group-hover:bg-[#00288e] group-hover:text-white transition-colors">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#00288e] mb-3">Apply</h3>
                  <p className="text-slate-500 mb-8 flex-grow leading-relaxed font-medium">Start a formal application, submit personal details, choose country/university preferences.</p>
                  <div className="flex items-center text-[#00288e] font-bold group-hover:gap-2 transition-all">
                    <span>Launch Application</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </button>
              </div>
              <button onClick={() => setStage(1)} className="mt-12 text-slate-400 font-bold uppercase text-[10px] tracking-widest hover:text-[#00288e] flex items-center gap-2 mx-auto">
                <Undo2 className="w-3.5 h-3.5" /> Back to Start
              </button>
            </section>
          )}

          {(stage === 'inquiry' || stage === 'apply') && (
            <section className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                  <button onClick={() => setStage(2)} className="size-10 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors">
                    <ArrowLeft className="w-5 h-5 text-[#00288e]" />
                  </button>
                  <h2 className="text-2xl font-black text-[#00288e] uppercase">
                    {stage === 'inquiry' ? 'General Inquiry' : 'Formal Application'}
                  </h2>
                </div>
                
                <div className="bg-white rounded-2xl p-8 shadow-2xl border-t-4 border-[#00288e]">
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="md:col-span-2 lg:col-span-3 pb-2 border-b border-slate-50">
                      <h4 className="font-bold text-[#00288e]">Personal & Contact Details</h4>
                    </div>
                    <div className="lg:col-span-1">
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Full Name</label>
                      <input 
                        name="name" required value={formData.name} onChange={handleInputChange}
                        className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="Full legal name" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Phone</label>
                      <input 
                        name="phone" required value={formData.phone} onChange={handleInputChange}
                        className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="+234..." 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Email Address</label>
                      <input 
                        name="email" required type="email" value={formData.email} onChange={handleInputChange}
                        className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="email@domain.com" 
                      />
                    </div>

                    <div className="md:col-span-2 lg:col-span-3 pb-2 pt-4 border-b border-slate-50">
                      <h4 className="font-bold text-[#00288e]">Preferences & Logistics</h4>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Application Category</label>
                      <div className="flex gap-2 p-1 bg-slate-50 rounded-lg">
                        <button 
                          type="button"
                          onClick={() => handleToggle('type', 'Study')}
                          className={cn("flex-1 py-2 text-[10px] font-black uppercase rounded transition-all", formData.type === 'Study' ? "bg-white text-[#00288e] shadow-sm" : "text-slate-400")}
                        >Study</button>
                        <button 
                          type="button"
                          onClick={() => handleToggle('type', 'Travel')}
                          className={cn("flex-1 py-2 text-[10px] font-black uppercase rounded transition-all", formData.type === 'Travel' ? "bg-white text-[#00288e] shadow-sm" : "text-slate-400")}
                        >Travel</button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Accompanied By</label>
                      <select 
                        name="accompaniedBy" value={formData.accompaniedBy} onChange={handleInputChange}
                        className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm"
                      >
                        <option value="Individual">Individual</option>
                        <option value="Spouse">With Spouse</option>
                        <option value="Spouse & Children">Spouse & Children</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Preferred Destination</label>
                      <input 
                        name="country" required value={formData.country} onChange={handleInputChange}
                        className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                        placeholder="e.g. UK, Canada" 
                      />
                    </div>

                    {stage === 'apply' && (
                      <>
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Preferred University</label>
                          <input 
                            name="universityPreference" value={formData.universityPreference} onChange={handleInputChange}
                            className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                            placeholder="Institution name" 
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Degree Level</label>
                          <select 
                            name="degreeLevel" value={formData.degreeLevel} onChange={handleInputChange}
                            className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm"
                          >
                            <option value="Undergraduate">Undergraduate</option>
                            <option value="Postgraduate">Postgraduate</option>
                            <option value="Doctorate">Doctorate</option>
                            <option value="Diploma">Diploma</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Course of Interest</label>
                          <input 
                            name="studyGoal" required value={formData.studyGoal} onChange={handleInputChange}
                            className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                            placeholder="Major field" 
                          />
                        </div>
                        <div className="lg:col-span-2">
                          <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Academic Background</label>
                          <input 
                            name="academicBackground" value={formData.academicBackground} onChange={handleInputChange}
                            className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm" 
                            placeholder="Highest degree earned & Institution" 
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">English Proficiency</label>
                          <select 
                            name="englishProficiency" value={formData.englishProficiency} onChange={handleInputChange}
                            className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm"
                          >
                            <option value="IELTS/TOEFL Taken">IELTS/TOEFL Taken</option>
                            <option value="Booking soon">Booking soon</option>
                            <option value="WAEC/NECO (No test)">WAEC/NECO (No test)</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="md:col-span-2 lg:col-span-3">
                          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <div className="size-10 rounded-full bg-[#0058be]/10 flex items-center justify-center text-[#0058be]">
                              <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div className="flex-grow">
                              <p className="font-bold text-sm">International Passport</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Do you currently hold a valid passport?</p>
                            </div>
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="passportStatus" value="Yes" checked={formData.passportStatus === 'Yes'} onChange={handleInputChange} className="text-[#00288e] focus:ring-[#00288e]" />
                                <span className="text-sm font-black uppercase">Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="passportStatus" value="No" checked={formData.passportStatus === 'No'} onChange={handleInputChange} className="text-[#00288e] focus:ring-[#00288e]" />
                                <span className="text-sm font-black uppercase">No</span>
                              </label>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {stage === 'inquiry' && (
                      <div className="md:col-span-2 lg:col-span-3">
                        <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Inquiry Details</label>
                        <textarea 
                          name="details" value={formData.details} onChange={handleInputChange}
                          className="w-full bg-slate-50 border-none rounded-lg p-3 focus:ring-2 focus:ring-[#00288e] font-bold text-sm h-32" 
                          placeholder="Describe how we can assist you..."
                        ></textarea>
                      </div>
                    )}

                    <div className="md:col-span-2 lg:col-span-3 pt-6">
                      <button 
                        type="submit" disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-[#00288e] to-[#1e40af] text-white rounded-lg font-bold text-lg shadow-2xl hover:brightness-110 flex items-center justify-center gap-3 transition-all"
                      >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (stage === 'inquiry' ? "Submit Inquiry" : "Launch Application Profile")}
                      </button>
                      <p className="text-center text-[10px] text-slate-400 mt-4 italic font-medium uppercase tracking-widest">
                        By submitting, you agree to the Basechan International data protection protocol.
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="mt-auto py-8 border-t border-slate-100 text-center px-6">
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">© 2024 Basechan International CRM. Registered Recruitment Node.</p>
      </footer>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9ff]">
        <Loader2 className="w-10 h-10 animate-spin text-[#00288e]" />
      </div>
    }>
      <ApplyPageContent />
    </Suspense>
  );
}