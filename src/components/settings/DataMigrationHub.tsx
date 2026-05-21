"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Download, 
  Upload, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Database,
  ShieldCheck,
  FileJson,
  Loader2,
  Trash2
} from "lucide-react";
import { dbOps } from "@/lib/db";
import { useToast } from "@/hooks/use-toast";
import { logSystemAction } from "@/lib/logger";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const REGISTRY_STORES = [
  'users', 'students', 'leads', 'tasks', 'activities', 
  'documents', 'settings', 'schools', 'invoices', 
  'notices', 'messages', 'branches', 'documentRequests', 
  'serviceRequests', 'commissionRules', 'commissionRecords', 'attendance'
];

/**
 * Universal Data Migration Hub
 * Facilitates project transitions via clinical JSON export/import protocols.
 */
export function DataMigrationHub() {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const { toast } = useToast();
  const { profile } = useAuth();

  /**
   * Protocol: Registry Export
   * Aggregates all IndexedDB stores into a single clinical manifest.
   */
  const handleExport = async () => {
    setExporting(true);
    try {
      const manifest: Record<string, any[]> = {};
      
      for (const store of REGISTRY_STORES) {
        manifest[store] = await dbOps.getAll(store);
      }

      const dataStr = JSON.stringify(manifest, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      
      const exportName = `BSIhub_Registry_Export_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportName);
      linkElement.click();

      await logSystemAction(
        "Registry Exported",
        "Full system manifest generated for migration.",
        profile?.fullName || "Admin"
      );

      toast({
        title: "Export Sequence Complete",
        description: "Your registry manifest has been downloaded.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Export Fault",
        description: "The migration node failed to package the registry.",
      });
    } finally {
      setExporting(false);
    }
  };

  /**
   * Protocol: Registry Ingestion
   * Parses a manifest and synchronizes it with the active database node.
   */
  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result as string;
        const manifest = JSON.parse(content);
        
        let totalImported = 0;
        
        // Use clinical sequential ingestion
        for (const store of REGISTRY_STORES) {
          const records = manifest[store] || [];
          for (const record of records) {
            // Determine the correct ID key for the store
            const id = record.id || record.uid;
            if (!id) continue;

            // Save to IndexedDB and queue for Firestore sync
            await dbOps.save(store, record);
            totalImported++;
          }
        }

        await logSystemAction(
          "Registry Ingested",
          `Imported ${totalImported} records from migration manifest.`,
          profile?.fullName || "Admin"
        );

        toast({
          title: "Migration Successful",
          description: `Synchronized ${totalImported} records with the new project node.`,
        });
        
        // Trigger a reload to refresh all caches
        setTimeout(() => window.location.reload(), 2000);
      };
      reader.readAsText(file);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Ingestion Fault",
        description: "The manifest format is invalid or corrupted.",
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card">
      <CardHeader className="bg-muted/30 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-md font-black uppercase tracking-widest text-foreground">Migration & Backup Node</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Clinical protocol for project-to-project data transitions.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 border rounded-2xl bg-background shadow-sm hover:border-primary/20 transition-all flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Download className="w-4 h-4 text-primary" />
                <h4 className="text-sm font-black uppercase tracking-widest">Generate Manifest</h4>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                Download your entire database as a JSON manifest. This includes students, leads, institutional logic, and financial vouchers. Use this to backup your data before changing projects.
              </p>
            </div>
            <Button 
              className="w-full h-11 font-black uppercase text-[10px] tracking-widest gap-2 shadow-lg shadow-primary/10"
              onClick={handleExport}
              disabled={exporting}
            >
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileJson className="w-4 h-4" />}
              Export Full Registry
            </Button>
          </div>

          <div className="p-6 border rounded-2xl bg-slate-50/50 shadow-sm border-dashed flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Upload className="w-4 h-4 text-green-600" />
                <h4 className="text-sm font-black uppercase tracking-widest">Restore Registry</h4>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                Ingest a previously exported manifest into this project. Records will be synchronized with the active Firestore node immediately. Existing records will be updated.
              </p>
            </div>
            <div className="relative">
              <input 
                type="file" 
                accept=".json" 
                className="hidden" 
                id="migration-upload" 
                onChange={handleImport}
                disabled={importing}
              />
              <Button 
                variant="outline"
                asChild
                className="w-full h-11 font-black uppercase text-[10px] tracking-widest gap-2 bg-background border-slate-200 hover:border-green-300"
              >
                <label htmlFor="migration-upload" className="cursor-pointer">
                  {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-green-600" />}
                  Restore from Manifest
                </label>
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-[9px] text-amber-700 font-bold uppercase leading-relaxed">
            CRITICAL PROTOCOL: After importing a manifest, ensure you are online so the synchronization engine can push the new dossiers to the cloud project. Manifest ingestion is permanent.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
