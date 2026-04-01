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
  BookOpen, 
  ExternalLink, 
  MoreVertical,
  GraduationCap,
  MapPin,
  Clock,
  Trash2
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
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
import { cn } from "@/lib/utils";

export default function InstitutionsPage() {
  const { institutes, loading, deleteInstitute } = useInstitutes();
  const { isAdmin } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<any>(null);

  const filteredInstitutes = institutes.filter(inst => 
    inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (school: any) => {
    setSelectedSchool(school);
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
            <Building2 className="w-7 h-7 text-primary" />
            Institutional Directory
          </h1>
          <p className="text-muted-foreground text-sm font-medium">Browse partner universities and academic programme registries.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsAddOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" /> Add Partner School
          </Button>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search by institution name or region..." 
            className="pl-10 h-11"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Accessing Registry...</p>
          </div>
        </div>
      ) : filteredInstitutes.length === 0 ? (
        <div className="h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center bg-white/50">
          <Building2 className="w-12 h-12 text-slate-200 mb-4" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No matching institutions found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInstitutes.map((inst) => (
            <Card key={inst.id} className="group hover:shadow-xl transition-all duration-300 border-none shadow-sm overflow-hidden">
              <div className="h-1.5 bg-slate-100 group-hover:bg-primary transition-colors"></div>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center shrink-0 border border-primary/10">
                    <GraduationCap className="w-6 h-6 text-primary" />
                  </div>
                  {isAdmin && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => handleEdit(inst)} className="text-[10px] font-black uppercase tracking-widest">Edit Node</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => deleteInstitute(inst.id)} className="text-[10px] font-black uppercase tracking-widest text-destructive">Purge Node</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
                <div className="mt-4">
                  <CardTitle className="text-lg font-black tracking-tight text-slate-900 group-hover:text-primary transition-colors">
                    {inst.name}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1 text-slate-500">
                    <Globe className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold uppercase tracking-widest">{inst.country}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-[8px] font-black uppercase h-5 bg-slate-50 border-slate-200">
                    {inst.intakeStatus || 'Open Intake'}
                  </Badge>
                  <Badge variant="outline" className="text-[8px] font-black uppercase h-5 bg-blue-50 border-blue-100 text-blue-600">
                    {inst.programmes?.length || 0} Registered Programmes
                  </Badge>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="text-[9px] font-black uppercase text-slate-400 mb-2">Available Slots</p>
                  <div className="space-y-2">
                    {(inst.programmes || []).slice(0, 2).map((prog: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 truncate max-w-[150px]">{prog.name}</span>
                        <span className="text-[10px] font-black text-slate-400">{prog.tuition}</span>
                      </div>
                    ))}
                    {(inst.programmes?.length || 0) > 2 && (
                      <p className="text-[9px] font-bold text-primary uppercase cursor-pointer" onClick={() => handleEdit(inst)}>
                        + {(inst.programmes?.length || 0) - 2} more programmes
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4">
                  <Button variant="outline" size="sm" className="w-full text-[9px] font-black uppercase tracking-widest h-9" onClick={() => handleEdit(inst)}>
                    Programme Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AddSchoolDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
      <EditSchoolDialog school={selectedSchool} open={isEditOpen} onOpenChange={setIsEditOpen} />
    </div>
  );
}
