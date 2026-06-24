
"use client";

import { useState } from "react";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Building2, 
  Search, 
  Plus, 
  Globe, 
  MoreVertical, 
  GraduationCap, 
  Trash2,
  Settings2
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AddSchoolDialog } from "@/components/institutions/AddSchoolDialog";
import { EditSchoolDialog } from "@/components/institutions/EditSchoolDialog";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { CompareModal } from "@/components/CompareModal";
import { cn } from "@/lib/utils";
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import { ContextMenuItem, ContextMenuSeparator, ContextMenuLabel } from "@/components/ui/context-menu";
import { Layers, X, Columns } from "lucide-react";

/**
 * University Directory
 * Management suite for partner universities and courses.
 */
export default function InstitutionsPage() {
  const { institutes, loading, deleteInstitute } = useInstitutes();
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<any>(null);

  // Compare States
  const [selectedForCompare, setSelectedForCompare] = useState<any[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const toggleCompare = (inst: any) => {
    setSelectedForCompare(prev => {
      const exists = prev.find(p => p.id === inst.id);
      if (exists) return prev.filter(p => p.id !== inst.id);
      if (prev.length >= 4) {
        toast({ variant: 'destructive', title: 'Comparison Limit', description: 'Maximum 4 institutions can be compared.' });
        return prev;
      }
      return [...prev, inst];
    });
  };

  const filteredInstitutes = institutes.filter(inst => 
    inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (school: any) => {
    setSelectedSchool(school);
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Building2 className="w-7 h-7 md:w-8 md:h-8 text-primary" />
            Universities
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm font-bold uppercase tracking-widest mt-1">Manage partner universities and available courses</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsAddOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 h-11 px-6 rounded-xl">
            <Plus className="w-4 h-4" /> Add University
          </Button>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search universities or regions..." 
            className="pl-12 h-12 bg-card border-none shadow-sm rounded-xl text-sm font-bold"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-4">Loading Universities...</p>
          </div>
        </div>
      ) : filteredInstitutes.length === 0 ? (
        <div className="h-64 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center bg-card shadow-inner">
          <Building2 className="w-12 h-12 text-slate-200 mb-4" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No results identified.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInstitutes.map((inst) => {
            const isCompared = selectedForCompare.some(p => p.id === inst.id);
            return (
            <ContextMenuActionWrapper
              key={inst.id}
              content={
                <>
                  <ContextMenuLabel className="text-[10px] font-black uppercase">University Actions</ContextMenuLabel>
                  <ContextMenuItem onClick={() => handleEdit(inst)}>
                    <Settings2 className="w-3.5 h-3.5 mr-2" /> Edit Details
                  </ContextMenuItem>
                  {isAdmin && (
                    <>
                      <ContextMenuSeparator />
                      <ContextMenuItem className="text-destructive" onClick={() => deleteInstitute(inst.id)}>
                        <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove University
                      </ContextMenuItem>
                    </>
                  )}
                </>
              }
            >
              <Card className="group hover:shadow-2xl transition-all duration-500 border-none shadow-sm overflow-hidden bg-card flex flex-col h-full">
                <div className="h-1.5 bg-slate-100 group-hover:bg-primary transition-colors duration-500"></div>
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center shrink-0 border border-primary/10 group-hover:scale-110 transition-transform">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); toggleCompare(inst); }}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-black uppercase tracking-widest transition shadow-sm",
                          isCompared ? 'bg-primary text-white border-primary' : 'bg-slate-50 text-slate-600 border-border hover:bg-slate-100'
                        )}
                      >
                        <Columns className="w-3 h-3" />
                        {isCompared ? 'On' : 'Cmp'}
                      </button>
                      {isAdmin && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-primary rounded-lg">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl border-none shadow-2xl">
                            <DropdownMenuItem onClick={() => handleEdit(inst)} className="text-[10px] font-black uppercase tracking-widest rounded-lg cursor-pointer">
                              <Settings2 className="w-3.5 h-3.5 mr-2" /> Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => deleteInstitute(inst.id)} className="text-[10px] font-black uppercase tracking-widest text-destructive focus:text-destructive rounded-lg cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                  <div className="mt-4">
                    <CardTitle className="text-lg font-black tracking-tight text-slate-900 group-hover:text-primary transition-colors uppercase leading-tight">
                      {inst.name}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1 text-slate-500">
                      <Globe className="w-3.5 h-3.5 text-primary/60" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">{inst.country}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6 flex-1 flex flex-col">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-[8px] font-black uppercase h-5 bg-slate-50 border-slate-200">
                      {inst.intakeStatus || 'Open Intake'}
                    </Badge>
                    <Badge variant="outline" className="text-[8px] font-black uppercase h-5 bg-blue-50 border-blue-100 text-blue-600">
                      {(inst.programmes || []).length} Courses
                    </Badge>
                  </div>

                  <div className="pt-4 border-t border-slate-50 flex-1">
                    <p className="text-[9px] font-black uppercase text-slate-400 mb-3 tracking-widest">Available Courses</p>
                    <div className="space-y-3">
                      {(inst.programmes || []).slice(0, 3).map((prog: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between text-[11px] font-bold group/item">
                          <span className="text-slate-700 truncate max-w-[160px] group-hover/item:text-primary transition-colors">{prog.name}</span>
                          <span className="text-[9px] font-black text-slate-400 whitespace-nowrap ml-2">{prog.tuition}</span>
                        </div>
                      ))}
                      {(inst.programmes?.length || 0) > 3 && (
                        <p className="text-[9px] font-black text-primary uppercase cursor-pointer hover:underline pt-1" onClick={() => handleEdit(inst)}>
                          + {(inst.programmes?.length || 0) - 3} more courses
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-auto">
                    <Button variant="outline" size="sm" className="w-full text-[9px] font-black uppercase tracking-[0.2em] h-10 rounded-xl border-slate-200 hover:border-primary/30 transition-all" onClick={() => handleEdit(inst)}>
                      Manage Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </ContextMenuActionWrapper>
            );
          })}
        </div>
      )}

      <AddSchoolDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
      <EditSchoolDialog school={selectedSchool} open={isEditOpen} onOpenChange={setIsEditOpen} />

      {/* Compare Floating Bar */}
      {selectedForCompare.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4">
          <div className="mx-auto max-w-7xl rounded-3xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {selectedForCompare.map((inst, idx) => (
                  <div key={idx} className="w-8 h-8 rounded-full border-2 border-background bg-primary/10 flex items-center justify-center">
                    <Layers className="w-4 h-4 text-primary" />
                  </div>
                ))}
              </div>
              <p className="text-sm font-black uppercase tracking-widest">
                {selectedForCompare.length} Institutions Selected
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setIsCompareModalOpen(true)}
                disabled={selectedForCompare.length < 2}
                className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <Columns className="w-4 h-4" /> Compare {selectedForCompare.length}
              </Button>
              <Button variant="outline" onClick={() => setSelectedForCompare([])} className="font-black uppercase text-[10px] tracking-widest h-11">
                Clear
              </Button>
            </div>
          </div>
        </div>
      )}

      <CompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        items={selectedForCompare}
        type="institution"
      />
    </div>
  );
}
