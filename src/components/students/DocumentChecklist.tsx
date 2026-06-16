"use client";

import React, { useState, useRef } from "react";
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Trash2, 
  FileUp,
  AlertCircle,
  X,
  Eye,
  Download,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

/**
 * Document Requirement Interface
 */
interface DocumentItem {
  id: string;
  label: string;
  status: 'Pending' | 'Uploaded';
  fileName?: string;
  fileBlobUrl?: string;
  type: 'fixed' | 'custom';
}

interface DocumentChecklistProps {
  studentName?: string;
}

const INITIAL_DOCUMENTS: DocumentItem[] = [
  { id: '1', label: 'Passport (Bio-Data Page)', status: 'Pending', type: 'fixed' },
  { id: '2', label: 'Academic Transcripts', status: 'Pending', type: 'fixed' },
  { id: '3', label: 'Statement of Purpose (SOP)', status: 'Pending', type: 'fixed' },
  { id: '4', label: 'Curriculum Vitae (CV)', status: 'Pending', type: 'fixed' },
  { id: '5', label: 'Letters of Recommendation (LORs)', status: 'Pending', type: 'fixed' },
  { id: '6', label: 'Proof of Funds (Bank Statement)', status: 'Pending', type: 'fixed' },
  { id: '7', label: 'TB Test Certificate', status: 'Pending', type: 'fixed' },
  { id: '8', label: 'English Proficiency (IELTS/WAEC)', status: 'Pending', type: 'fixed' },
];

/**
 * Required Documents Checklist Component
 * Manages mandatory and custom document requirements with automatic naming protocol.
 */
export function DocumentChecklist({ studentName = "Student" }: DocumentChecklistProps) {
  const [items, setItems] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const { toast } = useToast();

  const handleAddCustom = () => {
    if (!newLabel.trim()) return;
    const newItem: DocumentItem = {
      id: crypto.randomUUID(),
      label: newLabel.trim(),
      status: 'Pending',
      type: 'custom'
    };
    setItems(prev => [...prev, newItem]);
    setNewLabel("");
    setIsAdding(false);
    toast({ title: "Requirement Added", description: `Added custom item: ${newItem.label}` });
  };

  const handleRemoveCustom = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleFileUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>, itemLabel: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast({ variant: "destructive", title: "Format Error", description: "Only PDF transmissions are authorized for this record." });
      return;
    }

    // MANDATORY NAMING PROTOCOL: [FullName] [DocName].pdf
    const formattedName = `${studentName} ${itemLabel}.pdf`;
    
    // Create a local blob for viewing/downloading in this session
    const blobUrl = URL.createObjectURL(file);

    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, status: 'Uploaded', fileName: formattedName, fileBlobUrl: blobUrl } : item
    ));

    toast({ title: "Asset Ingested", description: `Synchronized ${formattedName} to vault.` });
  };

  const triggerUpload = (id: string) => {
    fileInputRefs.current[id]?.click();
  };

  const handleView = (url?: string) => {
    if (url) window.open(url, '_blank');
  };

  const handleDownload = (url: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="border-none shadow-xl bg-card overflow-hidden">
      <div className="h-1.5 bg-primary"></div>
      <CardHeader className="bg-muted/20 border-b">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-md font-black uppercase tracking-widest text-foreground flex items-center gap-2">
              <FileUp className="w-5 h-5 text-primary" />
              Document Verification Record
            </CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest mt-1">
              PROTOCOL: Files are automatically renamed to "[Student Name] [Requirement].pdf"
            </CardDescription>
          </div>
          <Button 
            size="sm" 
            variant={isAdding ? "ghost" : "outline"}
            onClick={() => setIsAdding(!isAdding)}
            className="h-9 px-4 font-black uppercase text-[9px] tracking-widest border-border hover:border-primary/30"
          >
            {isAdding ? <X className="w-3 h-3 mr-2" /> : <Plus className="w-3 h-3 mr-2" />}
            {isAdding ? "Cancel" : "Add Requirement"}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-6 space-y-6">
        {isAdding && (
          <div className="flex items-center gap-2 p-4 bg-primary/5 border border-dashed border-primary/20 rounded-xl animate-in slide-in-from-top-2">
            <Input 
              placeholder="e.g. Portfolio, Marriage Certificate..." 
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="h-10 bg-background border-none font-bold text-xs"
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustom()}
            />
            <Button size="sm" onClick={handleAddCustom} className="font-black uppercase text-[10px] h-10 px-6">
              Confirm
            </Button>
          </div>
        )}

        <div className="space-y-2">
          {items.map((item) => (
            <div 
              key={item.id} 
              className={cn(
                "group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border transition-all duration-300",
                item.status === 'Uploaded' ? "bg-green-50/30 border-green-100" : "bg-background border-slate-100 hover:border-primary/20 shadow-sm"
              )}
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-colors",
                  item.status === 'Uploaded' ? "bg-green-100 border-green-200 text-green-600" : "bg-amber-50 border-amber-100 text-amber-600"
                )}>
                  {item.status === 'Uploaded' ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className={cn(
                      "text-xs font-black uppercase tracking-tight truncate",
                      item.status === 'Uploaded' ? "text-green-800" : "text-slate-900"
                    )}>
                      {item.label}
                    </p>
                    {item.type === 'fixed' && (
                      <Badge variant="outline" className="text-[7px] font-black uppercase h-3.5 px-1 bg-slate-50 border-slate-200 text-slate-400">Mandatory</Badge>
                    )}
                  </div>
                  {item.status === 'Uploaded' ? (
                    <p className="text-[10px] font-bold text-green-600 uppercase truncate mt-0.5">
                      <FileText className="inline w-2.5 h-2.5 mr-1" />
                      {item.fileName}
                    </p>
                  ) : (
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Awaiting Transmission</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 sm:mt-0 sm:ml-4">
                <input 
                  type="file" 
                  accept=".pdf" 
                  className="hidden" 
                  ref={el => { fileInputRefs.current[item.id] = el; }}
                  onChange={(e) => handleFileUpload(item.id, e, item.label)}
                />
                
                {item.status === 'Uploaded' ? (
                  <div className="flex items-center gap-1">
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleView(item.fileBlobUrl)}
                      className="h-9 px-3 text-primary hover:bg-primary/10 font-black uppercase text-[9px] gap-2"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => item.fileBlobUrl && handleDownload(item.fileBlobUrl, item.fileName || 'document.pdf')}
                      className="h-9 px-3 text-green-600 hover:bg-green-50 font-black uppercase text-[9px] gap-2"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => triggerUpload(item.id)}
                      className="h-9 px-3 text-slate-400 hover:text-primary font-black uppercase text-[9px] gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Replace
                    </Button>
                  </div>
                ) : (
                  <Button 
                    size="sm" 
                    onClick={() => triggerUpload(item.id)}
                    className="h-9 font-black uppercase text-[9px] tracking-widest gap-2 min-w-[120px] shadow-lg shadow-primary/20"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload PDF
                  </Button>
                )}

                {item.type === 'custom' && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleRemoveCustom(item.id)}
                    className="h-9 w-9 text-slate-300 hover:text-red-600 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
          <p className="text-[9px] text-blue-700 font-bold uppercase leading-relaxed">
            All documents must be clear, legible PDF scans. Files are renamed to match the authorized student identity record upon ingestion.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
