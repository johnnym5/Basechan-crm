"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  FileUp, 
  Settings2, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Table,
  Columns
} from "lucide-react";
import { useStudents } from "@/hooks/useStudents";
import { useToast } from "@/hooks/use-toast";
import { logSystemAction } from "@/lib/logger";
import { useAuth } from "@/context/AuthContext";

type FieldMapping = {
  csvHeader: string;
  crmField: string | "skip";
};

const CRM_FIELDS = [
  { label: "Full Name", value: "name" },
  { label: "Email Address", value: "email" },
  { label: "Phone Number", value: "phone" },
  { label: "Interested Program", value: "program" },
  { label: "Target Intake", value: "intake" },
  { label: "Country", value: "country" },
];

export function CSVImportWizard() {
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [mappings, setMappings] = useState<FieldMapping[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addStudent } = useStudents();
  const { toast } = useToast();
  const { profile } = useAuth();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      preview: 5,
      complete: (results) => {
        if (results.meta.fields) {
          setHeaders(results.meta.fields);
          setPreviewData(results.data);
          // Initialize auto-mappings
          const initialMappings = results.meta.fields.map(header => {
            const normalized = header.toLowerCase();
            const match = CRM_FIELDS.find(f => normalized.includes(f.value) || normalized.includes(f.label.toLowerCase()));
            return { csvHeader: header, crmField: match ? match.value : "skip" };
          });
          setMappings(initialMappings);
        }
      },
    });
  };

  const handleMappingChange = (csvHeader: string, crmField: string) => {
    setMappings(prev => prev.map(m => m.csvHeader === csvHeader ? { ...m, crmField } : m));
  };

  const executeImport = async () => {
    if (!file) return;
    setImporting(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        let importedCount = 0;
        let errorCount = 0;

        for (const row of results.data as any[]) {
          try {
            const studentData: any = {
              status: "Lead",
              tags: ["Imported CRM"],
              createdAt: Date.now(),
              updatedAt: Date.now(),
            };

            mappings.forEach(m => {
              if (m.crmField !== "skip" && row[m.csvHeader]) {
                studentData[m.crmField] = String(row[m.csvHeader]).trim();
              }
            });

            // Basic validation
            if (studentData.name && studentData.email) {
              await addStudent(studentData);
              importedCount++;
            } else {
              errorCount++;
            }
          } catch (e) {
            errorCount++;
          }
        }

        await logSystemAction(
          "Data Migration Executed",
          `Imported ${importedCount} dossiers from file ${file.name}. Errors: ${errorCount}`,
          profile?.name || "Admin"
        );

        toast({
          title: "Migration Complete",
          description: `Successfully ingested ${importedCount} dossiers. ${errorCount} records skipped due to validation faults.`,
        });

        setImporting(false);
        setFile(null);
        setHeaders([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    });
  };

  return (
    <Card className="border-none shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <FileUp className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-md font-black uppercase tracking-widest">External CRM Ingestion Node</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Migrate legacy dossiers via CSV terminal</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-8">
        {!file ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="group border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer hover:bg-primary/5 hover:border-primary/30 transition-all"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              accept=".csv" 
              className="hidden" 
            />
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <FileUp className="w-8 h-8 text-slate-400 group-hover:text-primary" />
            </div>
            <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Select Source Manifest</h4>
            <p className="text-[10px] text-slate-500 uppercase font-bold mt-1">Accepts high-fidelity .csv transmissions only</p>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border">
              <div className="flex items-center gap-3">
                <Table className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs font-black uppercase text-slate-900">{file.name}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">Payload: {(file.size / 1024).toFixed(1)} KB • {headers.length} Headers Identified</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase" onClick={() => { setFile(null); setHeaders([]); }}>Discard</Button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Columns className="w-4 h-4 text-primary" />
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Field Correspondence Protocol</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {headers.map(header => {
                  const mapping = mappings.find(m => m.csvHeader === header);
                  return (
                    <div key={header} className="flex items-center justify-between p-3 border rounded-xl bg-white shadow-sm hover:border-primary/20 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          mapping?.crmField !== 'skip' ? "bg-green-500" : "bg-slate-300"
                        )} />
                        <span className="text-[10px] font-black uppercase text-slate-600 truncate">{header}</span>
                      </div>
                      <Select 
                        value={mapping?.crmField || "skip"} 
                        onValueChange={(val) => handleMappingChange(header, val)}
                      >
                        <SelectTrigger className="h-8 w-32 text-[9px] font-black uppercase border-slate-100 bg-slate-50/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="skip" className="text-[9px] font-black uppercase">Ignore Field</SelectItem>
                          {CRM_FIELDS.map(field => (
                            <SelectItem key={field.value} value={field.value} className="text-[9px] font-black uppercase">
                              Map to: {field.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-[10px] font-black uppercase text-amber-900">Pre-Migration Audit</p>
                <p className="text-[9px] font-bold text-amber-700 uppercase mt-0.5">
                  Dossiers will be provisioned at 'Lead' stage. Ensure Name and Email headers are correctly mapped to prevent transmission failure.
                </p>
              </div>
            </div>

            <Button 
              className="w-full h-12 font-black uppercase tracking-widest shadow-lg shadow-primary/20" 
              onClick={executeImport}
              disabled={importing || !mappings.some(m => m.crmField === 'name') || !mappings.some(m => m.crmField === 'email')}
            >
              {importing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing Migration Stream...
                </>
              ) : (
                <>
                  Initialize Batch Migration
                  <CheckCircle2 className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}