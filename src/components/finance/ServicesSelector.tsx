"use client";

import React, { useState, useMemo } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Calculator, 
  Percent, 
  TrendingUp, 
  Banknote, 
  Info,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Service Configuration Interface
 */
interface ServiceOption {
  id: string;
  label: string;
  defaultAmount: number;
  requiresInterest: boolean;
  requiresPercentage: boolean;
}

const AGENCY_SERVICES: ServiceOption[] = [
  { id: "app-charge", label: "Application Service Charge", defaultAmount: 150, requiresInterest: false, requiresPercentage: true },
  { id: "pof", label: "Proof of Funds (POF)", defaultAmount: 1000, requiresInterest: true, requiresPercentage: false },
  { id: "sop", label: "Statement of Purpose (SOP)", defaultAmount: 50, requiresInterest: false, requiresPercentage: false },
  { id: "visa-charge", label: "Visa Application Charge", defaultAmount: 490, requiresInterest: false, requiresPercentage: false },
  { id: "accommodation", label: "Accommodation", defaultAmount: 800, requiresInterest: false, requiresPercentage: true },
  { id: "pickup", label: "Airport Pickup", defaultAmount: 100, requiresInterest: false, requiresPercentage: false },
  { id: "import", label: "Pre-generated Files for Import", defaultAmount: 200, requiresInterest: false, requiresPercentage: false },
  { id: "leads", label: "Lead Generation", defaultAmount: 500, requiresInterest: false, requiresPercentage: true },
];

/**
 * Services Selector Component
 * Admin tool for service-specific financial configuration.
 */
export function ServicesSelector() {
  const [selectedId, setSelectedId] = useState<string>("");
  const [amount, setAmount] = useState<number>(0);
  const [percentage, setPercentage] = useState<number>(0);
  const [interestRate, setInterestRate] = useState<number>(0);

  const selectedService = useMemo(() => 
    AGENCY_SERVICES.find(s => s.id === selectedId),
  [selectedId]);

  // Logic: Calculate Total Yield
  // Result = Base Amount + (Amount * Interest / 100) + (Amount * Percentage / 100)
  const totalYield = useMemo(() => {
    if (!amount) return 0;
    const interest = (amount * interestRate) / 100;
    const pct = (amount * percentage) / 100;
    return amount + interest + pct;
  }, [amount, interestRate, percentage]);

  const handleServiceChange = (id: string) => {
    const service = AGENCY_SERVICES.find(s => s.id === id);
    if (service) {
      setSelectedId(id);
      setAmount(service.defaultAmount);
      // Reset variables not relevant to the new service if desired, 
      // or keep them for manual adjustments.
    }
  };

  return (
    <Card className="border-none shadow-xl bg-card overflow-hidden">
      <div className="h-1.5 bg-primary"></div>
      <CardHeader className="bg-muted/20 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-md font-black uppercase tracking-widest text-foreground">Service Yield Calculator</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Configure specific service costs and interest details.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-8">
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Active Service</Label>
          <Select onValueChange={handleServiceChange} value={selectedId}>
            <SelectTrigger className="h-12 bg-input border-none font-black uppercase text-[10px] rounded-xl">
              <SelectValue placeholder="Choose a service path..." />
            </SelectTrigger>
            <SelectContent>
              {AGENCY_SERVICES.map((service) => (
                <SelectItem key={service.id} value={service.id} className="text-[10px] font-black uppercase">
                  {service.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedService ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Base Amount (£)</Label>
              <div className="relative">
                <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/60" />
                <Input 
                  type="number" 
                  value={amount} 
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="h-12 pl-10 bg-input border-none font-black text-sm rounded-xl"
                />
              </div>
            </div>

            <div className={cn("space-y-2 transition-opacity", !selectedService.requiresPercentage && "opacity-40")}>
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Service Percentage (%)</Label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500/60" />
                <Input 
                  type="number" 
                  value={percentage} 
                  onChange={(e) => setPercentage(Number(e.target.value))}
                  className="h-12 pl-10 bg-input border-none font-black text-sm rounded-xl"
                  placeholder="0"
                />
              </div>
            </div>

            <div className={cn("space-y-2 transition-opacity", !selectedService.requiresInterest && "opacity-40")}>
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Interest Rate (%)</Label>
              <div className="relative">
                <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500/60" />
                <Input 
                  type="number" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="h-12 pl-10 bg-input border-none font-black text-sm rounded-xl"
                  placeholder="0"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center border-2 border-dashed rounded-2xl bg-muted/5">
            <Info className="w-8 h-8 text-slate-200 mx-auto mb-2" />
            <p className="text-[10px] font-black uppercase text-slate-400">Identify a service to initialize calculation.</p>
          </div>
        )}

        {selectedService && (
          <div className="pt-6 border-t border-dashed flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-600">
                <ChevronRight className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Calculated Service Total</p>
                <p className="text-2xl font-black text-foreground">£{totalYield.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-end">
              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[8px] font-black uppercase h-6 px-3">
                Yield: £{(totalYield - amount).toLocaleString()}
              </Badge>
              <Badge variant="outline" className="bg-slate-100 text-slate-600 border-none text-[8px] font-black uppercase h-6 px-3">
                Registry ID: {selectedId}
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
