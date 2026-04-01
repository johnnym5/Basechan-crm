
"use client";

import { useState } from "react";
import { useLeads } from "@/hooks/useLeads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Filter, 
  Globe, 
  MoreVertical,
  Target,
  RefreshCw,
  Mail,
  Zap
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AddLeadDialog } from "@/components/leads/AddLeadDialog";
import { ConvertLeadDialog } from "@/components/leads/ConvertLeadDialog";
import { cn } from "@/lib/utils";

/**
 * Lead Management Terminal
 * Production-ready ingestion and conversion node.
 */
export default function LeadsPage() {
  const { leads, loading, deleteLead } = useLeads();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConvertAction = (lead: any) => {
    setSelectedLead(lead);
    setIsConvertOpen(true);
  };

  const metrics = {
    new: leads.filter(l => l.stage === 'New').length,
    active: leads.filter(l => l.stage !== 'Converted' && l.stage !== 'Lost').length,
    converted: leads.filter(l => l.stage === 'Converted').length,
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Lead Pipeline</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Ingest, score, and convert recruitment opportunities.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-slate-200" onClick={() => window.location.href = '/dashboard/settings'}>
            <Zap className="w-4 h-4 text-amber-500" /> Bulk Ingestion
          </Button>
          <Button onClick={() => setIsAddOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" /> New Lead Node
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Unprocessed Inflow', val: metrics.new, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Nurturing Segment', val: metrics.active, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Successful Yield', val: metrics.converted, color: 'text-green-600', bg: 'bg-green-50' },
        ].map(stat => (
          <Card key={stat.label} className="border-none shadow-sm bg-card overflow-hidden">
            <div className={cn("h-1", stat.color.replace('text', 'bg'))} />
            <CardContent className="p-6">
              <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em]">{stat.label}</p>
              <p className={cn("text-3xl font-black mt-2", stat.color)}>{stat.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search leads by candidate, email or origin..." 
            className="pl-12 h-12 bg-card border-none shadow-sm rounded-xl font-bold text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="hidden sm:flex gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-slate-200 rounded-xl px-6">
          <Filter className="w-4 h-4" /> Pipeline Stage
        </Button>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Candidate Identification</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Target Path</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Origin</TableHead>
                <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredLeads.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-400 font-black uppercase text-[10px]">No lead nodes identified.</TableCell></TableRow>
              ) : filteredLeads.map((lead) => (
                <TableRow key={lead.id} className="hover:bg-muted/20 transition-colors border-b last:border-0 group">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-primary/5 flex items-center justify-center text-primary font-black text-xs border border-primary/10 group-hover:scale-110 transition-transform">
                        {lead.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-black text-foreground text-sm uppercase truncate">{lead.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Mail className="w-2.5 h-2.5 text-slate-400" />
                          <p className="text-[10px] text-muted-foreground font-bold truncate">{lead.email}</p>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className={cn(
                      "text-[8px] font-black uppercase border-none px-2 py-0.5",
                      lead.stage === 'New' ? 'bg-blue-100 text-blue-700' : 
                      lead.stage === 'Converted' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    )}>
                      {lead.stage}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs font-black text-slate-700 uppercase">
                      <Globe className="w-3.5 h-3.5 text-primary/60" />
                      {lead.country}
                    </div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-1 tracking-tighter truncate max-w-[150px]">{lead.studyGoal}</p>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-200 bg-slate-50">
                      {lead.source}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {lead.stage !== 'Converted' && (
                        <Button size="sm" className="h-9 px-4 text-[10px] font-black uppercase tracking-widest bg-green-600 hover:bg-green-700 gap-2 shadow-lg shadow-green-600/10" onClick={() => handleConvertAction(lead)}>
                          <Target className="w-3.5 h-3.5" /> Convert
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-primary transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl border-none shadow-2xl">
                          <DropdownMenuItem className="text-[10px] font-black uppercase tracking-widest rounded-lg">Schedule Follow-up</DropdownMenuItem>
                          <DropdownMenuItem className="text-[10px] font-black uppercase tracking-widest rounded-lg">Transfer Record</DropdownMenuItem>
                          <DropdownMenuItem className="text-[10px] font-black uppercase tracking-widest text-destructive focus:text-destructive rounded-lg" onClick={() => deleteLead(lead.id)}>Archive Dossier</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <AddLeadDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
      <ConvertLeadDialog lead={selectedLead} open={isConvertOpen} onOpenChange={setIsConvertOpen} />
    </div>
  );
}
