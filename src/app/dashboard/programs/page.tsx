
"use client";

import { useState } from "react";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Globe, GraduationCap, Banknote, Calendar, ChevronRight, Bookmark } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

/**
 * Smart Program Finder
 * High-fidelity course and university discovery engine.
 */
export default function ProgramFinderPage() {
  const { institutes, loading } = useInstitutes();
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [feeRange, setFeeRange] = useState([0, 50000]);

  const allPrograms = institutes.flatMap(inst => 
    inst.programmes.map(p => ({ ...p, university: inst.name, country: inst.country, city: inst.city, institutionId: inst.id }))
  );

  const filteredPrograms = allPrograms.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.university.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry = countryFilter === "all" || p.country === countryFilter;
    const matchesLevel = levelFilter === "all" || p.level === levelFilter;
    // Note: p.tuition is a string in the current seed, ideally would be numeric for slider
    const matchesFee = true; 

    return matchesSearch && matchesCountry && matchesLevel && matchesFee;
  });

  const countries = Array.from(new Set(institutes.map(i => i.country)));
  const levels = Array.from(new Set(allPrograms.map(p => p.level)));

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">Smart Program Finder</h1>
        <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Discover global education opportunities aligned with your profile.</p>
      </div>

      <Card className="border-none shadow-xl bg-card overflow-hidden">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Search programs or universities..." 
                className="pl-10 h-12 bg-muted/20 border-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={countryFilter} onValueChange={setCountryFilter}>
              <SelectTrigger className="h-12 border-none bg-muted/20 text-xs font-black uppercase">
                <SelectValue placeholder="All Countries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {countries.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="h-12 border-none bg-muted/20 text-xs font-black uppercase">
                <SelectValue placeholder="All Levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                {levels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scanning University Registries...</p>
              </div>
            </div>
          ) : filteredPrograms.length === 0 ? (
            <div className="h-64 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center bg-muted/5">
              <Search className="w-12 h-12 text-slate-200 mb-4" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No matching programs identified.</p>
            </div>
          ) : (
            filteredPrograms.map((prog, idx) => (
              <Card key={idx} className="group hover:shadow-2xl transition-all duration-300 border-none shadow-sm overflow-hidden bg-card">
                <div className="h-1.5 bg-slate-100 group-hover:bg-primary transition-colors"></div>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center shrink-0 border border-primary/10">
                      <GraduationCap className="w-8 h-8 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-black text-foreground group-hover:text-primary transition-colors">{prog.title}</h3>
                          <div className="flex items-center gap-2 mt-1 text-slate-500">
                            <Globe className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{prog.university} • {prog.city}, {prog.country}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary">
                          <Bookmark className="w-5 h-5" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                        <div className="space-y-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Study Level</p>
                          <Badge variant="secondary" className="text-[9px] font-black uppercase">{prog.level}</Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Tuition Fee</p>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Banknote className="w-3.5 h-3.5 text-green-600" />
                            {prog.tuition}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Intake</p>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Calendar className="w-3.5 h-3.5 text-blue-600" />
                            Various
                          </div>
                        </div>
                        <div className="flex items-end justify-end">
                          <Button size="sm" className="gap-2 text-[10px] font-black uppercase tracking-widest h-9 px-4">
                            Details <ChevronRight className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-lg bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Filter className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Advanced Protocols</CardTitle>
              <CardDescription className="text-[9px] text-slate-400 uppercase font-bold">Refine discovery parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase">Tuition Ceiling</span>
                  <span className="text-xs font-bold text-primary">£50,000</span>
                </div>
                <Slider defaultValue={[50000]} max={100000} step={1000} className="py-4" />
              </div>

              <div className="space-y-3">
                <p className="text-[9px] font-black uppercase text-slate-500">Eligibility Factors</p>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-[10px] font-bold uppercase">Scholarship Priority</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="text-[10px] font-bold uppercase">Work Permit Eligible</span>
                </div>
              </div>

              <Button className="w-full bg-primary hover:bg-primary/90 font-black uppercase text-[10px] tracking-widest h-12 shadow-lg shadow-primary/20">
                Apply Filters
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Shortlisted Programs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="py-8 text-center border-2 border-dashed rounded-2xl">
                <Bookmark className="w-8 h-8 text-slate-100 mx-auto mb-2" />
                <p className="text-[9px] font-black uppercase text-slate-400">Registry Empty</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
