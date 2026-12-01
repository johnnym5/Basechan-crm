"use client";

import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useServiceRequests } from "@/hooks/useServiceRequests";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plane, 
  Home, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Plus,
  Loader2,
  CreditCard,
  Banknote,
} from "lucide-react";
import { cn, formatDateSafe } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ServicesHubLayout } from "@/components/services/ServicesHubLayout";
import { getServiceRequestState, getStudentServiceRequests } from "@/lib/student-portal/services";
import type { ServiceRequest } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * Student Support Services Portal
 * Unified node for Accommodation, Travel, and Visa guidance requests.
 */
export default function StudentServicesPage() {
  const { trustedIdentity, loading: authLoading, accessState } = useAuth();
  const { students, loading: studentsLoading } = useStudents();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const isPortalAccount = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";

  // Identify Student Profile
  const linkedStudents = useMemo(() => students.filter((student) => trustedIdentity?.role === "student"
    ? student.userId === trustedIdentity.uid
    : trustedIdentity?.role === "parent" && student.parentId === trustedIdentity.uid), [students, trustedIdentity]);
  const studentRecord = linkedStudents.find((student) => student.id === selectedStudentId) || linkedStudents[0] || null;

  useEffect(() => {
    if (studentRecord && !linkedStudents.some((student) => student.id === selectedStudentId)) setSelectedStudentId(studentRecord.id);
  }, [linkedStudents, selectedStudentId, studentRecord]);

  const { requests, addRequest, loading: reqsLoading } = useServiceRequests(isPortalAccount ? studentRecord?.id : undefined, false);

  const studentRequests = useMemo(() => {
    if (!studentRecord) return [];
    return getStudentServiceRequests(requests, studentRecord.id, studentRecord.agencyId);
  }, [studentRecord, requests]);

  const handleRequest = async (type: ServiceRequest["type"], data: Record<string, unknown>): Promise<boolean> => {
    if (!studentRecord) return false;
    setLoading(true);
    try {
      await addRequest({
        ...data,
        type,
      });
      toast({
        title: "Request saved",
        description: `Your ${type.toLowerCase()} request was saved on this device and queued to sync.`,
      });
      return true;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Request not saved",
        description: "We could not save this request locally. Please try again.",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || studentsLoading) {
    return <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">Loading services…</div>;
  }
  if (accessState !== "ready" || !trustedIdentity) {
    return <div className="mx-auto mt-12 max-w-lg rounded-3xl bg-muted/50 p-8 text-center"><h1 className="text-xl font-semibold">Services unavailable</h1><p className="mt-2 text-sm text-muted-foreground">Sign in with an active CRM account to view service options.</p></div>;
  }

  if (!isPortalAccount) {
    return <ServicesHubLayout />;
  }

  if (!studentRecord) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-muted/50 p-8 text-center">
        <h1 className="text-xl font-semibold">Student record not linked</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your portal account is not linked to a student record yet. Contact your adviser to request access to services.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-primary" />
            Logistical Support Portal
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm font-bold uppercase tracking-widest mt-1">Submit and track accommodation, travel, and visa support requests.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {trustedIdentity?.role === "parent" && linkedStudents.length > 1 && <Select value={studentRecord?.id} onValueChange={setSelectedStudentId}>
            <SelectTrigger className="h-9 w-full rounded-lg bg-white text-xs sm:w-56"><SelectValue placeholder="Choose student" /></SelectTrigger>
            <SelectContent>{linkedStudents.map((student) => <SelectItem key={student.id} value={student.id}>{student.name}</SelectItem>)}</SelectContent>
          </Select>}
          <Badge variant="outline" className="w-fit bg-primary/5 text-primary border-primary/20 py-1.5 px-4 gap-2">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-[10px] font-black uppercase tracking-widest">Requests save offline and sync when connected</span>
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* REQUEST CENTER */}
        <div className="lg:col-span-2 space-y-8">
          <Tabs defaultValue="accommodation" className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-14 p-0 gap-8 mb-8 overflow-x-auto scrollbar-hide">
              <TabsTrigger value="accommodation" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <Home className="w-4 h-4 mr-2" />
                Accommodation
              </TabsTrigger>
              <TabsTrigger value="travel" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <Plane className="w-4 h-4 mr-2" />
                Travel & Logistics
              </TabsTrigger>
              <TabsTrigger value="visa" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                <CreditCard className="w-4 h-4 mr-2" />
                Visa Guidance
              </TabsTrigger>
            </TabsList>

            <TabsContent value="accommodation" className="mt-0">
              <Card className="border-none shadow-xl bg-card overflow-hidden">
                <div className="h-1 bg-primary/20"></div>
                <CardHeader>
                  <CardTitle className="text-lg font-black uppercase tracking-widest">Accommodation Request</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase">Tell your adviser what housing support you need. This is a request, not a booking or reservation.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const formData = new FormData(form);
                    void handleRequest("Accommodation", Object.fromEntries(formData)).then(saved => saved && form.reset());
                  }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Housing Type</Label>
                        <Select name="accommodationType" defaultValue="Single">
                          <SelectTrigger className="h-11 bg-muted/30 border-none font-bold"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Single" className="text-[10px] font-black uppercase">Single Studio</SelectItem>
                            <SelectItem value="Shared" className="text-[10px] font-black uppercase">Shared Apartment</SelectItem>
                            <SelectItem value="Homestay" className="text-[10px] font-black uppercase">Homestay (Host Family)</SelectItem>
                            <SelectItem value="Family" className="text-[10px] font-black uppercase">Family Unit</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Target University Proximity</Label>
                        <Input name="universityId" placeholder="e.g., Coventry Main Campus" className="h-11 bg-muted/30 border-none font-bold" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Monthly Budget Record</Label>
                        <div className="relative">
                          <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                          <Input name="budget" placeholder="£ 800 - 1,200" className="h-11 pl-10 bg-muted/30 border-none font-bold" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Target Arrival Date</Label>
                      <Input name="arrivalDate" type="date" min={new Date().toISOString().slice(0, 10)} className="h-11 bg-muted/30 border-none font-bold" required />
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-12 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20" disabled={loading || reqsLoading}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Accommodation Request"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="travel" className="mt-0">
              <Card className="border-none shadow-xl bg-card overflow-hidden">
                <div className="h-1 bg-blue-500/20"></div>
                <CardHeader>
                  <CardTitle className="text-lg font-black uppercase tracking-widest">Travel & Logistics Record</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase">Coordinate airport pickup and mandatory insurance assets.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const formData = new FormData(form);
                    void handleRequest("Travel", Object.fromEntries(formData)).then(saved => saved && form.reset());
                  }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Target Airport</Label>
                        <Input name="airport" placeholder="e.g., London Heathrow (LHR)" className="h-11 bg-muted/30 border-none font-bold" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Flight Arrival Date</Label>
                      <Input name="arrivalDate" type="date" min={new Date().toISOString().slice(0, 10)} className="h-11 bg-muted/30 border-none font-bold" required />
                      </div>
                    </div>
                    <div className="flex gap-6 items-center p-4 bg-muted/20 rounded-xl">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" name="pickupRequired" id="pickup" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
                        <Label htmlFor="pickup" className="text-[10px] font-black uppercase cursor-pointer">Airport Pickup Protocol</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" name="insuranceRequired" id="insurance" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
                        <Label htmlFor="insurance" className="text-[10px] font-black uppercase cursor-pointer">Travel Insurance Guidance</Label>
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-12 font-black uppercase text-[10px] tracking-widest bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20" disabled={loading || reqsLoading}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Travel Request"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="visa" className="mt-0">
              <Card className="border-none shadow-xl bg-card overflow-hidden">
                <div className="h-1 bg-amber-500/20"></div>
                <CardHeader>
                  <CardTitle className="text-lg font-black uppercase tracking-widest">Visa Support Request</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase">Ask your adviser for general preparation support. This does not submit a visa application or provide legal advice.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const formData = new FormData(form);
                    void handleRequest("Visa", Object.fromEntries(formData)).then(saved => saved && form.reset());
                  }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Destination Authority</Label>
                        <Input name="destinationCountry" defaultValue={studentRecord.destinationCountry || ""} className="h-11 bg-muted/30 border-none font-bold" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Current Phase</Label>
                          <Badge className="h-11 w-full bg-muted/30 text-slate-600 border-none font-black text-[10px] uppercase flex justify-start px-4">Request only</Badge>
                      </div>
                    </div>
                    <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                        <p className="text-[9px] text-amber-700 font-bold uppercase leading-relaxed">
                          This request records that you would like adviser support. It does not check documents, contact an embassy, or replace official immigration guidance.
                      </p>
                    </div>
                    <Button type="submit" className="w-full h-12 font-black uppercase text-[10px] tracking-widest bg-amber-600 hover:bg-amber-700 shadow-lg shadow-amber-600/20" disabled={loading || reqsLoading}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Visa Support Request"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* STATUS TRACKER */}
        <div className="space-y-6">
          <Card className="border-none shadow-lg bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6 opacity-5">
              <Clock className="w-24 h-24" />
            </div>
            <CardHeader className="relative z-10">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Transmission Queue</CardTitle>
              <CardDescription className="text-[9px] text-slate-400 uppercase font-bold">Your submitted requests</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 space-y-4">
              {reqsLoading ? (
                <div className="py-10 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                </div>
              ) : studentRequests.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-white/10 rounded-2xl">
                  <Plus className="w-8 h-8 text-white/10 mx-auto mb-2" />
                  <p className="text-[9px] font-black uppercase text-slate-500">No service requests yet</p>
                </div>
              ) : (
                studentRequests.map(req => (
                  <div key={req.id} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {req.type === 'Accommodation' ? <Home className="w-3.5 h-3.5 text-primary" /> : req.type === 'Travel' ? <Plane className="w-3.5 h-3.5 text-blue-400" /> : <CreditCard className="w-3.5 h-3.5 text-amber-400" />}
                        <span className="text-[10px] font-black uppercase tracking-widest">{req.type}</span>
                      </div>
                      <Badge variant="outline" className={cn(
                        "text-[7px] font-black uppercase px-1.5 h-4 border-none",
                        getServiceRequestState(req.status) === "submitted" && "bg-blue-500/20 text-blue-400",
                        getServiceRequestState(req.status) === "in-progress" && "bg-amber-500/20 text-amber-300",
                        getServiceRequestState(req.status) === "complete" && "bg-green-500/20 text-green-400",
                        getServiceRequestState(req.status) === "cancelled" && "bg-slate-500/20 text-slate-300"
                      )}>
                        {req.status}
                      </Badge>
                    </div>
                    <p className="text-[9px] text-slate-400 font-medium uppercase truncate">ID: {req.id.slice(0, 8)}</p>
                    <p className="text-[8px] text-slate-500 mt-1 uppercase font-bold">Initialized: {formatDateSafe(req.createdAt, 'MMM d, HH:mm')}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                Compliance Pulse
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 border space-y-2">
                <p className="text-[9px] font-black uppercase text-slate-400">Immigration Status</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">CAS ISSUANCE</span>
                  <Badge variant="secondary" className="text-[8px] font-black uppercase px-1.5 h-4">{studentRecord?.casStatus || 'Pending'}</Badge>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border space-y-2">
                <p className="text-[9px] font-black uppercase text-slate-400">Financial Clearance</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">POF VERIFIED</span>
                  <Badge variant="secondary" className={cn(
                    "text-[8px] font-black uppercase px-1.5 h-4",
                    studentRecord?.pofStatus === 'Verified' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  )}>{studentRecord?.pofStatus || 'Pending'}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-muted/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">More services</CardTitle>
              <CardDescription>These modules are not available in the current portal.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-background/70 px-4 py-3">
                <span>Webinar listings</span><Badge variant="secondary">Not available yet</Badge>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-background/70 px-4 py-3">
                <span>Paid or partner services</span><Badge variant="secondary">Not connected</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
