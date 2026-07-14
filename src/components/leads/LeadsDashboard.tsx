"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Download,
  Filter,
  Mail,
  Phone,
  Plus,
  Search,
  Upload,
  UserRound,
} from "lucide-react";
import { TabDataTable } from "@/components/students/profile/table/TabDataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MaterialPopUpCard,
  MaterialPopUpCardBody,
  MaterialPopUpCardContent,
  MaterialPopUpCardDescription,
  MaterialPopUpCardFooter,
  MaterialPopUpCardHeader,
  MaterialPopUpCardTitle,
} from "@/components/ui/material-pop-up-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStudents } from "@/hooks/useStudents";
import { useToast } from "@/hooks/use-toast";
import type { BusinessModel, Student } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/useUIStore";
import Link from "next/link";
import { AddStudentDialog } from "@/components/students/AddStudentDialog";

const leadStages = ["Lead", "Contacted", "Qualified", "Nurturing", "Converted"] as const;

const pipelineLabels: Record<string, string> = {
  Lead: "Created",
  Contacted: "Counselling Booked",
  Qualified: "Qualified",
  Nurturing: "Nurturing",
  Converted: "Converted",
};

const stageTone: Record<string, string> = {
  Lead: "bg-[#EADDFF] text-[#4F378B]",
  Contacted: "bg-[#FFF8E6] text-[#725B00]",
  Qualified: "bg-[#D7EEF0] text-[#006A6A]",
  Nurturing: "bg-[#F7F2FA] text-slate-700",
  Converted: "bg-[#DDEEDC] text-[#2D6A3E]",
};

function LeadProfileCard({
  lead,
  open,
  onOpenChange,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="lg" className="max-h-[88vh]">
        <MaterialPopUpCardHeader className="bg-[#F7F2FA] pr-16">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-[24px] bg-[#EADDFF] text-[#4F378B]">
            <UserRound className="h-6 w-6" />
          </div>
          <MaterialPopUpCardTitle>{lead?.name ?? "Lead Profile"}</MaterialPopUpCardTitle>
          <MaterialPopUpCardDescription>
            Pipeline profile preview for quick CRM review.
          </MaterialPopUpCardDescription>
        </MaterialPopUpCardHeader>

        <MaterialPopUpCardBody className="space-y-4 bg-[#FFFBFE]">
          {lead ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[24px] bg-[#F7F2FA] p-4">
                  <p className="text-xs font-semibold text-slate-500">Email</p>
                  <p className="mt-1 break-all text-sm font-semibold text-slate-950">{lead.email}</p>
                </div>
                <div className="rounded-[24px] bg-[#F7F2FA] p-4">
                  <p className="text-xs font-semibold text-slate-500">Phone</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">{lead.phone}</p>
                </div>
                <div className="rounded-[24px] bg-[#F7F2FA] p-4">
                  <p className="text-xs font-semibold text-slate-500">Study Goal</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">{lead.studyGoal}</p>
                </div>
                <div className="rounded-[24px] bg-[#F7F2FA] p-4">
                  <p className="text-xs font-semibold text-slate-500">Source</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">{lead.source}</p>
                </div>
              </div>
              <div className="rounded-[28px] bg-[#EEF6F7] p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={cn("rounded-full px-3 py-1", stageTone[lead.stage])}>
                    {pipelineLabels[lead.stage]}
                  </Badge>
                  <Badge className="rounded-full bg-white px-3 py-1 text-slate-700">
                    {lead.businessModel === "B2B" ? "B2B Partner" : "B2C Direct"}
                  </Badge>
                  <Badge className="rounded-full bg-white px-3 py-1 text-slate-700">
                    {lead.country}
                  </Badge>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {lead.notes || "No internal notes have been added to this lead yet."}
                </p>
              </div>
            </>
          ) : null}
        </MaterialPopUpCardBody>

        <MaterialPopUpCardFooter className="bg-[#FFFBFE]">
          <Button type="button" variant="outline" className="rounded-full" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button type="button" className="rounded-full bg-[#4F378B] px-5 text-white hover:bg-[#3f2d70]">
            Open Full Profile
          </Button>
        </MaterialPopUpCardFooter>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}

export function LeadsDashboard() {
  const { students, updateStudent } = useStudents();
  const { toast } = useToast();
  const { openStudentProfile, openBatchAction } = useUIStore();
  const [businessModel, setBusinessModel] = useState<BusinessModel>("B2C");
  const [searchQuery, setSearchQuery] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);

  const filteredLeads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return students.filter((student) => {
      // Filter out non-lead students implicitly if they don't have lead stages
      if (!leadStages.includes(student.stage as any)) return false;

      const matchesBusinessModel = student.businessModel === businessModel || student.tags?.includes(businessModel);
      const matchesSearch =
        !query ||
        [student.name, student.email, student.phone, student.country, student.utmSource, student.counselorName]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));
      const matchesFlag = !flaggedOnly || student.stage === "Lead" || student.stage === "Nurturing";

      return matchesBusinessModel && matchesSearch && matchesFlag;
    });
  }, [businessModel, flaggedOnly, students, searchQuery]);

  const columns = useMemo<ColumnDef<Student>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Lead",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-slate-950">{row.original.name}</p>
            <p className="mt-1 text-xs text-slate-500">{row.original.country}</p>
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: "Contact",
        cell: ({ row }) => (
          <div className="space-y-1 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>{row.original.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <span>{row.original.phone}</span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "studyGoal",
        header: "Study Goal",
        cell: ({ row }) => <span className="text-sm text-slate-700">{row.original.program || row.original.course}</span>,
      },
      {
        accessorKey: "source",
        header: "Source",
        cell: ({ row }) => (
          <Badge className="rounded-full bg-[#F7F2FA] px-3 py-1 text-xs text-slate-700 hover:bg-[#F7F2FA]">
            {row.original.utmSource || "Manual"}
          </Badge>
        ),
      },
      {
        accessorKey: "stage",
        header: "Pipeline Stage",
        cell: ({ row }) => (
          <Select
            value={row.original.stage}
            onValueChange={async (value: string) => {
              await updateStudent(row.original.id, { stage: value });
              toast({
                title: "Pipeline updated",
                description: `${row.original.name} moved to ${pipelineLabels[value]}.`,
              });
            }}
          >
            <SelectTrigger
              onClick={(event) => event.stopPropagation()}
              className={cn("h-10 min-w-[190px] rounded-full border-0 px-4 font-semibold", stageTone[row.original.stage])}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-3xl">
              {leadStages.map((stage) => (
                <SelectItem key={stage} value={stage} className="rounded-2xl">
                  {pipelineLabels[stage]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: "counselorName",
        header: "Owner",
        cell: ({ row }) => (
          <span className="text-sm text-slate-600">{row.original.counselorName || "Unassigned"}</span>
        ),
      },
    ],
    [toast, updateStudent]
  );

  const handleCsvExport = () => {
    const headers = ["Name", "Email", "Phone", "Country", "Program", "Source", "Stage", "Business Model"];
    const rows = filteredLeads.map((student) =>
      [student.name, student.email, student.phone, student.country, student.program, student.utmSource, student.stage, student.businessModel]
        .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
        .join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `basechan-${businessModel.toLowerCase()}-leads.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <section className="rounded-[32px] bg-[#FFFBFE] p-4 ring-1 ring-[#E7E0EC] sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Bulk Leads Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Manage direct and partner funnels from one pipeline surface.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-full bg-[#F7F2FA] p-1">
              {(["B2C", "B2B"] as BusinessModel[]).map((model) => (
                <Button
                  key={model}
                  type="button"
                  variant="ghost"
                  onClick={() => setBusinessModel(model)}
                  className={cn(
                    "rounded-full px-4 text-sm font-semibold hover:bg-white/70",
                    businessModel === model && "bg-[#EADDFF] text-[#21005D] hover:bg-[#EADDFF]"
                  )}
                >
                  {model === "B2C" ? "B2C (Direct)" : "B2B (Partners)"}
                </Button>
              ))}
            </div>
            <Button type="button" variant="outline" className="rounded-full bg-white" onClick={handleCsvExport}>
              <Download className="h-4 w-4" />
              CSV
            </Button>
            <Button
              type="button"
              variant="outline"
              className={cn("rounded-full bg-white", flaggedOnly && "bg-[#FFF8E6] text-[#725B00]")}
              onClick={() => setFlaggedOnly((current) => !current)}
            >
              <Filter className="h-4 w-4" />
              Flagged
            </Button>
            <Link href="/dashboard/students/import">
              <Button type="button" variant="outline" className="rounded-full bg-white">
                <Upload className="h-4 w-4" />
                Import Leads
              </Button>
            </Link>
            <Button 
              type="button" 
              className="rounded-full bg-[#4F378B] px-5 text-white hover:bg-[#3f2d70]"
              onClick={() => setIsAddLeadOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Create Lead
            </Button>
          </div>
        </div>

        <div className="mt-4 flex min-h-14 items-center rounded-full bg-[#F7F2FA] px-4">
          <Search className="mr-3 h-5 w-5 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search leads by name, email, country, source, or owner..."
            className="border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0"
          />
        </div>
      </section>

      <TabDataTable
        title={`${filteredLeads.length} ${businessModel} leads`}
        data={filteredLeads}
        columns={columns}
        getRowId={(row) => row.id}
        emptyMessage="No leads match this dashboard view."
        onRowClick={(lead) => {
          openStudentProfile(lead.id);
        }}
        onBatchConvert={() => openBatchAction('convert')}
      />

      <AddStudentDialog open={isAddLeadOpen} onOpenChange={setIsAddLeadOpen} />
    </div>
  );
}
