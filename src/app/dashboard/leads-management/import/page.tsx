"use client";

/**
 * @fileOverview Excel Leads Import Wizard
 *
 * Three-step flow:
 *   1. Drop / select the XLSX file  →  workbook is parsed client-side
 *   2. Choose which sheets to import, preview rows, see duplicate flags
 *   3. Run the import → row-counted progress → summary report
 */

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  parseWorkbook,
  importLeads,
  markDuplicates,
  type ImportProgress,
  ParsedWorkbook,
  SheetPreview,
} from "@/services/excel-import-service";
import type { BusinessModel } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  FileSpreadsheet,
  Upload,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  SkipForward,
  Loader2,
  ArrowRight,
  Table,
  AlertTriangle,
} from "lucide-react";

// ─── Step types ───────────────────────────────────────────────────────────────
type Step = "upload" | "configure" | "importing" | "done";

interface ImportSummary {
  imported: number;
  skipped: number;
  errors: number;
  batchId: string;
  auditSaved: boolean;
  rejectedRows: { sheetName: string; rowIndex: number; reasons: string[] }[];
}

// ─── Sheet badge colours per type ─────────────────────────────────────────────
const TYPE_BADGE: Record<string, string> = {
  data: "bg-blue-100 text-blue-700",
  unmapped: "bg-amber-100 text-amber-800",
  skip: "bg-slate-100 text-slate-400 line-through",
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function ImportLeadsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { profile, agencyId } = useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [workbook, setWorkbook] = useState<ParsedWorkbook | null>(null);
  const [selectedSheets, setSelectedSheets] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState<ImportProgress>({ processed: 0, total: 0, imported: 0, skipped: 0, errors: 0 });
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [parsing, setParsing] = useState(false);
  const [defaultBusinessModel, setDefaultBusinessModel] = useState<BusinessModel>("B2C");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File handling ────────────────────────────────────────────────────────
  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast({ variant: "destructive", title: "Invalid File", description: "Please upload an Excel (.xlsx) file." });
      return;
    }

    setParsing(true);
    try {
      const wb = await parseWorkbook(file);
      await markDuplicates(wb.sheets);
      setWorkbook(wb);

      // Pre-select all non-skip sheets
      const autoSelected = new Set(
        wb.sheets.filter(s => s.type !== "skip" && s.rows.length > 0).map(s => s.sheetName)
      );
      setSelectedSheets(autoSelected);
      setStep("configure");
    } catch (err) {
      toast({ variant: "destructive", title: "Parse Error", description: "Could not read the workbook. Make sure it is a valid Excel file." });
    } finally {
      setParsing(false);
    }
  }, [toast]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  // ── Sheet selection ──────────────────────────────────────────────────────
  const toggleSheet = (name: string) => {
    setSelectedSheets(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const selectedSheetPreviews: SheetPreview[] =
    workbook?.sheets.filter(s => selectedSheets.has(s.sheetName)) ?? [];

  const totalPreviewRows = selectedSheetPreviews.reduce((s, sh) => s + sh.rows.length, 0);
  const dupCount = selectedSheetPreviews.reduce(
    (s, sh) => s + sh.rows.filter(r => r.duplicate).length, 0
  );
  const rejectedPreviewRows = selectedSheetPreviews.flatMap(sheet =>
    sheet.rows.filter(row => row.validationErrors?.length).map(row => ({
      sheetName: sheet.sheetName,
      rowIndex: row.rowIndex,
      reasons: row.validationErrors || [],
    }))
  );
  const invalidCount = rejectedPreviewRows.length;
  const netNew = Math.max(0, totalPreviewRows - dupCount - invalidCount);

  // ── Run import ───────────────────────────────────────────────────────────
  const runImport = async () => {
    if (!workbook || selectedSheetPreviews.length === 0) return;
    if (!agencyId) {
      toast({ variant: "destructive", title: "Auth Error", description: "No agencyId found. Please re-login." });
      return;
    }

    setStep("importing");
    setProgress({ processed: 0, total: selectedSheetPreviews.reduce((sum, sheet) => sum + sheet.rows.length, 0), imported: 0, skipped: 0, errors: 0 });

    try {
      const result = await importLeads(
        selectedSheetPreviews,
        agencyId,
        profile?.fullName || "System",
        workbook.fileName,
        defaultBusinessModel,
        setProgress,
      );

      setSummary(result);
      if (!result.auditSaved) {
        toast({ variant: "destructive", title: "Import saved without audit log", description: `${result.imported} leads were saved locally, but the batch audit record could not be saved. Do not retry without checking the Leads list first.` });
      }

      // Invalidate React Query so the Leads tab refreshes
      await queryClient.invalidateQueries({ queryKey: ["leads"] });

      setStep("done");
    } catch (err: any) {
      toast({ variant: "destructive", title: "Import Failed", description: err.message });
      setStep("configure");
    }
  };

  // ─── Render helpers ──────────────────────────────────────────────────────
  const renderUpload = () => (
    <div className="flex flex-col items-center gap-8 max-w-xl mx-auto py-8">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <FileSpreadsheet className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-xl font-black uppercase tracking-tight text-foreground">Upload Leads Workbook</h2>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">
          Accepts .xlsx and .xls — columns matched from headers
        </p>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "w-full border-2 border-dashed rounded-2xl p-12 flex flex-col items-center gap-4 cursor-pointer transition-all duration-200",
          isDragging
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-border hover:border-primary/50 hover:bg-muted/30"
        )}
      >
        {parsing ? (
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        ) : (
          <Upload className={cn("w-10 h-10 transition-colors", isDragging ? "text-primary" : "text-muted-foreground")} />
        )}
        <div className="text-center">
          <p className="font-black uppercase text-sm text-foreground">
            {parsing ? "Parsing workbook…" : isDragging ? "Release to upload" : "Drop your file here"}
          </p>
          <p className="text-xs text-muted-foreground font-bold mt-1">or click to browse</p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={onFileChange}
        id="xlsx-file-input"
      />

      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center">
        Data is parsed entirely in your browser — no file is uploaded to a server.
      </p>
    </div>
  );

  const renderConfigure = () => {
    if (!workbook) return null;

    return (
      <div className="space-y-6">
        {/* File banner */}
        <div className="flex items-center gap-3 bg-card border rounded-xl p-4">
          <FileSpreadsheet className="w-5 h-5 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-black text-sm uppercase truncate">{workbook.fileName}</p>
            <p className="text-[10px] text-muted-foreground font-bold uppercase">
              {workbook.sheets.length} sheets detected
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="font-black text-[10px] uppercase shrink-0"
            onClick={() => { setWorkbook(null); setStep("upload"); }}
          >
            Change File
          </Button>
        </div>

        {/* Sheet selector grid */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
            Select Sheets to Import
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {workbook.sheets.map(sheet => {
              const isSelected = selectedSheets.has(sheet.sheetName);
              const isSkip = sheet.type === "skip";
              const dupRows = sheet.rows.filter(r => r.duplicate).length;
              const invalidRows = sheet.rows.filter(row => row.validationErrors?.length).length;
              const newRows = sheet.rows.length - dupRows - invalidRows;

              return (
                <button
                  key={sheet.sheetName}
                  id={`sheet-btn-${sheet.sheetName.replace(/\s+/g, '-')}`}
                  type="button"
                  disabled={isSkip}
                  onClick={() => toggleSheet(sheet.sheetName)}
                  className={cn(
                    "text-left rounded-xl border p-3 transition-all duration-150 group",
                    isSkip
                      ? "opacity-40 cursor-not-allowed bg-muted/30"
                      : isSelected
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border hover:border-primary/40 hover:bg-muted/20"
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn(
                      "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                      isSelected ? "bg-primary border-primary" : "border-border"
                    )}>
                      {isSelected && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </span>
                    <Badge className={cn("text-[8px] font-black uppercase border-none px-1.5", TYPE_BADGE[sheet.type] ?? "bg-muted")}>
                      {sheet.type}
                    </Badge>
                  </div>
                  <p className={cn("font-black text-xs uppercase mt-2 truncate", isSkip && "line-through")}>{sheet.sheetName}</p>
                  {!isSkip && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] font-bold text-green-600">{newRows} ready</span>
                      {dupRows > 0 && <span className="text-[9px] font-bold text-amber-500">{dupRows} dup</span>}
                      {invalidRows > 0 && <span className="text-[9px] font-bold text-red-600">{invalidRows} rejected</span>}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview table for first selected sheet */}
        {selectedSheetPreviews[0]?.rows.length > 0 && (
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
              <Table className="w-3.5 h-3.5" />
              Row Preview — {selectedSheetPreviews[0].sheetName}
              <span className="text-primary">(first 10 rows)</span>
            </p>
            <div className="overflow-x-auto rounded-xl border bg-card">
              <table className="w-full text-[10px] font-bold">
                <thead className="bg-muted/50">
                  <tr>
                    {["Name", "Email", "Phone", "Course", "Assigned staff", "Source / medium", "Stage", "Review"].map(h => (
                      <th key={h} className="px-3 py-2 text-left font-black uppercase text-muted-foreground whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {selectedSheetPreviews[0].rows.slice(0, 10).map((row, i) => (
                    <tr key={i} className={cn("border-t border-border/50", row.duplicate && "opacity-50 bg-amber-50/30")}>
                      <td className="px-3 py-2 max-w-[120px] truncate font-black text-foreground">{row.name || "—"}</td>
                      <td className="px-3 py-2 max-w-[140px] truncate text-muted-foreground">{row.email || "—"}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{row.phone || "—"}</td>
                      <td className="px-3 py-2 max-w-[100px] truncate text-muted-foreground">{row.course || "—"}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-primary">{row.counselorName || "—"}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{row.channel || "—"}</td>
                      <td className="px-3 py-2"><Badge className="text-[8px] bg-blue-100 text-blue-700 border-none font-black">{row.stage}</Badge></td>
                      <td className="px-3 py-2 text-center" title={row.validationErrors?.join(" ") || (row.duplicate ? "Duplicate contact" : "Ready to import")}>
                        {row.validationErrors?.length
                          ? <XCircle className="w-3 h-3 text-red-600 mx-auto" />
                          : row.duplicate
                            ? <AlertTriangle className="w-3 h-3 text-amber-500 mx-auto" />
                            : <CheckCircle2 className="w-3 h-3 text-green-500 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary footer */}
        {rejectedPreviewRows.length > 0 && (
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
            <h3 className="text-sm font-semibold text-red-900">Rows needing correction ({invalidCount})</h3>
            <ul className="mt-2 space-y-1 text-xs text-red-800">
              {rejectedPreviewRows.slice(0, 8).map((row, index) => (
                <li key={`${row.sheetName}-${row.rowIndex}-${index}`}>{row.sheetName}, row {row.rowIndex}: {row.reasons.join(" ")}</li>
              ))}
            </ul>
            {invalidCount > 8 && <p className="mt-2 text-xs text-red-800">And {invalidCount - 8} more rejected rows.</p>}
          </div>
        )}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card border rounded-xl p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <p className="text-[9px] uppercase font-black text-muted-foreground">Total Rows</p>
              <p className="text-2xl font-black text-foreground">{totalPreviewRows}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase font-black text-muted-foreground">New Leads</p>
              <p className="text-2xl font-black text-green-600">{netNew}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase font-black text-muted-foreground">Duplicates</p>
              <p className="text-2xl font-black text-amber-500">{dupCount}</p>
            </div>
            <div>
              <label htmlFor="default-business-model" className="text-[9px] uppercase font-black text-muted-foreground">Default type</label>
              <select id="default-business-model" value={defaultBusinessModel} onChange={event => setDefaultBusinessModel(event.target.value as BusinessModel)} className="mt-1 h-9 rounded-md border border-input bg-background px-2 text-sm">
                <option value="B2C">B2C</option>
                <option value="B2B">B2B</option>
              </select>
            </div>
          </div>

          <Button
            id="run-import-btn"
            disabled={netNew === 0 || selectedSheets.size === 0}
            onClick={runImport}
            className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg"
          >
            Import {netNew} Leads
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderImporting = () => (
    <div className="flex flex-col items-center gap-8 max-w-md mx-auto py-12">
      <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
      <div className="text-center">
        <h2 className="text-xl font-black uppercase tracking-tight">Importing Leads</h2>
        <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">
          Writing to local database…
        </p>
      </div>
      <div className="w-full space-y-2">
        <div id="import-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.processed} className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-[width]" style={{ width: `${progress.total ? Math.round((progress.processed / progress.total) * 100) : 0}%` }} />
        </div>
        <p className="text-center text-[10px] font-black uppercase text-muted-foreground">{progress.processed} of {progress.total} rows · {progress.imported} saved · {progress.skipped} skipped · {progress.errors} rejected</p>
      </div>
    </div>
  );

  const renderDone = () => {
    if (!summary) return null;
    return (
      <div className="flex flex-col items-center gap-8 max-w-md mx-auto py-12">
        <div className="w-20 h-20 rounded-2xl bg-green-50 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <div className="text-center">
          <h2 className={cn("text-xl font-black uppercase tracking-tight", summary.auditSaved ? "text-green-700" : "text-amber-700")}>
            {summary.auditSaved ? "Import Complete" : "Import Complete · Audit Warning"}
          </h2>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">
            Batch ID: {summary.batchId.slice(0, 8).toUpperCase()}
          </p>
        </div>

        {!summary.auditSaved && <div role="alert" className="w-full rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Leads shown as imported above were saved locally, but this import&apos;s audit record could not be saved. Check the Leads list before retrying.
        </div>}

        <div className="grid grid-cols-3 gap-4 w-full">
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto mb-1" />
            <p className="text-2xl font-black text-green-700">{summary.imported}</p>
            <p className="text-[8px] font-black uppercase text-green-600">Imported</p>
          </div>

          <div className="bg-amber-50 rounded-xl p-4 text-center">
            <SkipForward className="w-5 h-5 text-amber-500 mx-auto mb-1" />
            <p className="text-2xl font-black text-amber-600">{summary.skipped}</p>
            <p className="text-[8px] font-black uppercase text-amber-500">Skipped</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <XCircle className="w-5 h-5 text-red-500 mx-auto mb-1" />
            <p className="text-2xl font-black text-red-600">{summary.errors}</p>
            <p className="text-[8px] font-black uppercase text-red-500">Errors</p>
          </div>
        </div>

        {summary.rejectedRows.length > 0 && (
          <div className="w-full rounded-xl border border-red-200 bg-red-50 p-4 text-left">
            <h3 className="text-sm font-semibold text-red-900">Rejected rows ({summary.rejectedRows.length})</h3>
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-red-800">
              {summary.rejectedRows.slice(0, 25).map((row, index) => (
                <li key={`${row.sheetName}-${row.rowIndex}-${index}`}>{row.sheetName}, row {row.rowIndex}: {row.reasons.join(" ")}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => { setWorkbook(null); setSelectedSheets(new Set()); setSummary(null); setProgress({ processed: 0, total: 0, imported: 0, skipped: 0, errors: 0 }); setStep("upload"); }}
            className="font-black uppercase text-[10px] tracking-widest h-11"
            id="import-another-btn"
          >
            Import Another File
          </Button>
          <Button
            onClick={() => router.push("/dashboard/leads-management?view=leads")}
            className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg"
            id="view-leads-btn"
          >
            View Leads
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  };

  // ─── Step indicator ──────────────────────────────────────────────────────
  const steps: { key: Step; label: string }[] = [
    { key: "upload", label: "Upload" },
    { key: "configure", label: "Configure" },
    { key: "importing", label: "Import" },
    { key: "done", label: "Done" },
  ];
  const stepIndex = steps.findIndex(s => s.key === step);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="gap-2 font-black uppercase text-[10px] tracking-widest"
          id="import-back-btn"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <FileSpreadsheet className="w-7 h-7 text-primary" />
            Import Leads
          </h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-0.5">
            Excel → Lead Registry Pipeline
          </p>
        </div>
      </div>

      {/* Step progress bar */}
      <div className="flex items-center gap-0">
        {steps.map((s, i) => (
          <div key={s.key} className="flex items-center flex-1">
            <div className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1 transition-all",
              i <= stepIndex ? "bg-primary/10" : "bg-transparent"
            )}>
              <span className={cn(
                "w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black shrink-0",
                i < stepIndex ? "bg-primary text-white" : i === stepIndex ? "bg-primary text-white" : "bg-muted text-muted-foreground"
              )}>
                {i < stepIndex ? <CheckCircle2 className="w-3 h-3" /> : i + 1}
              </span>
              <span className={cn(
                "text-[9px] font-black uppercase tracking-widest whitespace-nowrap",
                i <= stepIndex ? "text-primary" : "text-muted-foreground"
              )}>{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={cn("h-px flex-1 transition-colors", i < stepIndex ? "bg-primary" : "bg-border")} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-card border rounded-2xl p-6 shadow-sm">
        {step === "upload" && renderUpload()}
        {step === "configure" && renderConfigure()}
        {step === "importing" && renderImporting()}
        {step === "done" && renderDone()}
      </div>
    </div>
  );
}

