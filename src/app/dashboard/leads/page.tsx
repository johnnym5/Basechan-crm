
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Filter, 
  UserPlus, 
  Mail, 
  Phone, 
  Globe, 
  ChevronRight,
  MoreVertical,
  Calendar,
  Zap,
  Target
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

/**
 * Lead Management Terminal
 * Production-ready ingestion and conversion node.
 */
export default function LeadsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const dummyLeads = [
    { id: 'LD-001', name: 'Amara Okafor', email: 'amara.o@example.com', country: 'Nigeria', goal: 'MSc Data Science', stage: 'New', source: 'Website', date: '2024-03-20' },
    { id: 'LD-002', name: 'Zaid Al-Farsi', email: 'zaid.z@example.com', country: 'UAE', goal: 'BEng Mechanical', stage: 'Qualified', source: 'Referral', date: '2024-03-18' },
    { id: 'LD-003', name: 'Sophie Chen', email: 's.chen@example.com', country: 'China', goal: 'MBA', stage: 'Nurturing', source: 'Agent Portal', date: '2024-03-15' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Lead Pipeline</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Ingest, score, and convert recruitment opportunities.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-slate-200">
            <Zap className="w-4 h-4 text-amber-500" /> Bulk Import
          </Button>
          <Button className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" /> New Lead
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Inflow', val: '1,284', color: 'text-blue-600' },
          { label: 'Conversion Pulse', val: '18.4%', color: 'text-green-600' },
          { label: 'Stalled Nodes', val: '42', color: 'text-amber-600' },
          { label: 'Hot Targets', val: '156', color: 'text-red-600' },
        ].map(stat => (
          <Card key={stat.label} className="border-none shadow-sm bg-card">
            <CardContent className="p-4">
              <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{stat.label}</p>
              <p className={cn("text-2xl font-black mt-1", stat.color)}>{stat.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search leads by name, email or goal..." 
            className="pl-10 h-11 bg-card border-none shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="gap-2 h-11 font-black uppercase text-[10px] tracking-widest border-slate-200">
          <Filter className="w-4 h-4" /> Pipeline Stage
        </Button>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Candidate</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-center">Stage</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Target Path</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-center">Origin</TableHead>
              <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Operational Commands</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dummyLeads.map((lead) => (
              <TableRow key={lead.id} className="hover:bg-muted/20 transition-colors border-b last:border-0">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black text-xs border border-primary/10">
                      {lead.name.slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-black text-foreground text-sm">{lead.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">{lead.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge className={cn(
                    "text-[8px] font-black uppercase border-none px-2 py-0.5",
                    lead.stage === 'New' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  )}>
                    {lead.stage}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    {lead.country}
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{lead.goal}</p>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-200">
                    {lead.source}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button size="sm" className="h-8 text-[9px] font-black uppercase tracking-widest bg-green-600 hover:bg-green-700 gap-2">
                      <Target className="w-3.5 h-3.5" /> Convert
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem className="text-[10px] font-black uppercase">Schedule Follow-up</DropdownMenuItem>
                        <DropdownMenuItem className="text-[10px] font-black uppercase">Transfer Lead</DropdownMenuItem>
                        <DropdownMenuItem className="text-[10px] font-black uppercase text-destructive">Archive Record</DropdownMenuItem>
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
  );
}
