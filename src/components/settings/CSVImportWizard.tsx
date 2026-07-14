"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  FileUp, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Table,
  Columns,
  FileSpreadsheet
} from "lucide-react";
import { useStudents } from "@/hooks/useStudents";
import { useToast } from "@/hooks/use-toast";
import { logSystemAction } from "@/lib/logger";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

type FieldMapping = {
  csvHeader: string;
  crmField: string | "skip";
};

const CRM_FIELDS = [
  { label: "Full Name", value: "name" },
  { label: "Email Address", value: "email" },
  { label: "Phone Number", value: "phone" },
  { label: "Interested Program / Goal", value: "program" },
  { label: "Country", value: "country" },
  { label: "Lead Source", value: "utmSource" },
];

/**
 * Universal Data Migration Portal
 * Supports Excel and CSV ingestion with a clinical mapping protocol.
 */
export function CSVImportWizard() {
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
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
    const isExcel = selectedFile.name.endsWith('.xlsx') || selectedFile.name.endsWith('.xls');

    if (isExcel) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        if (jsonData.length > 0) {
          const excelHeaders = jsonData[0].map(h => String(h));
          setHeaders(excelHeaders);
          initializeMappings(excelHeaders);
        }
      };
      reader.readAsArrayBuffer(selectedFile);
    } else {
      Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        preview: 1,
        complete: (results) => {
          if (results.meta.fields) {
            setHeaders(results.meta.fields);
            initializeMappings(results.meta.fields);
          }
        },
      });
    }
  };

  const initializeMappings = (headersList: string[]) => {
    const initialMappings = headersList.map(header => {
      const normalized = header.toLowerCase();
      // Intelligent auto-mapping attempts
      const match = CRM_FIELDS.find(f => 
        normalized.includes(f.value.toLowerCase()) || 
        normalized.includes(f.label.toLowerCase()) ||
        (f.value === 'name' && normalized === 'full name') ||
        (f.value === 'email' && normalized === 'email address')
      );
      return { csvHeader: header, crmField: match ? match.value : "skip" };
    });
    setMappings(initialMappings);
  };

  const handleMappingChange = (csvHeader: string, crmField: string) => {
    setMappings(prev => prev.map(m => m.csvHeader === csvHeader ? { ...m, crmField } : m));
  };

  const processImportData = async (data: any[]) => {
    let importedCount = 0;
    let errorCount = 0;

    for (const row of data) {
      try {
        const leadData: any = {
          stage: "Lead",
          status: "Lead",
          utmSource: "Bulk Import",
          businessModel: "B2C", // Default for imports
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        mappings.forEach(m => {
          if (m.crmField !== "skip" && row[m.csvHeader]) {
            leadData[m.crmField] = String(row[m.csvHeader]).trim();
          }
        });

        // Basic clinical validation
        if (leadData.name && leadData.email) {
          await addStudent(leadData);
          importedCount++;
        } else {
          errorCount++;
        }
      } catch (e) {
        errorCount++;
      }
    }

    await logSystemAction(
      "Lead Manifest Ingested",
      `Imported ${importedCount} leads from ${file?.name}. Errors: ${errorCount}`,
      profile?.fullName || "Admin"
    );

    toast({
      title: "Ingestion Sequence Complete",
      description: `Successfully synchronized ${importedCount} lead records. ${errorCount} records were dismissed due to invalid metadata.`,
    });

    setImporting(false);
    setFile(null);
    setHeaders([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const executeImport = async () => {
    if (!file) return;
    setImporting(true);

    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

    if (isExcel) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
        await processImportData(jsonData);
      };
      reader.readAsArrayBuffer(file);
    } else {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          await processImportData(results.data);
        }
      });
    }
  };

  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card">
      <CardHeader className="bg-muted/20 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <FileUp className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-md font-black uppercase tracking-widest text-foreground">CRM Migration Hub</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Universal migration portal for CSV and Excel manifests.</CardDescription>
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
              accept=".csv, .xlsx, .xls" 
              className="hidden" 
            />
            <div className="w-16 h-16 bg-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <FileSpreadsheet className="w-8 h-8 text-slate-400 group-hover:text-primary" />
            </div>
            <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Select Source Manifest</h4>
            <p className="text-[10px] text-slate-500 uppercase font-bold mt-1">Authorized formats: .xlsx, .xls, .csv</p>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border">
              <div className="flex items-center gap-3 min-w-0">
                <Table className="w-5 h-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-black uppercase text-slate-900 truncate">{file.name}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">Size: {(file.size / 1024).toFixed(1)} KB • {headers.length} Headers Identified</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase" onClick={() => { setFile(null); setHeaders([]); }}>Discard</Button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Columns className="w-4 h-4 text-primary" />
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Pipeline Mapping Protocol</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {headers.map(header => {
                  const mapping = mappings.find(m => m.csvHeader === header);
                  return (
                    <div key={header} className="flex items-center justify-between p-3 border rounded-xl bg-background shadow-sm hover:border-primary/20 transition-colors">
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
                <p className="text-[10px] font-black uppercase text-amber-900">Inflow Validation</p>
                <p className="text-[9px] font-bold text-amber-700 uppercase mt-0.5 leading-relaxed">
                  Mapping must include 'Full Name' and 'Email Address'. All imported Profiles will be initialized as B2C leads in the 'New' stage.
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
                  Synchronizing Profiles...
                </>
              ) : (
                <>
                  Establish Lead Sequence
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
