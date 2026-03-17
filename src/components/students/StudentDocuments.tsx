"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Upload, 
  Eye, 
  Download, 
  Trash2,
  FileCheck,
  CreditCard,
  GraduationCap,
  Banknote
} from "lucide-react";
import { format } from "date-fns";
import { useDocuments } from "@/hooks/useDocuments";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StudentDocumentsProps {
  studentId: string;
}

export function StudentDocuments({ studentId }: StudentDocumentsProps) {
  const { documents, loading, addDocument, deleteDocument } = useDocuments(studentId);
  const [selectedCategory, setSelectedCategory] = useState<string>("Application");

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'ID': return CreditCard;
      case 'Certificate': return GraduationCap;
      case 'Application': return FileCheck;
      case 'Financial': return Banknote;
      default: return FileText;
    }
  };

  const handleUpload = async () => {
    await addDocument({
      studentId,
      name: `${selectedCategory}_Doc_${Date.now().toString().slice(-4)}.pdf`,
      category: selectedCategory as any,
      size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
    });
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Accessing Vault...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Asset Transmission Node</h3>
          <p className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5">Categorize and secure academic/identity assets.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-32 h-9 text-[10px] font-bold uppercase">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ID">ID / Passport</SelectItem>
              <SelectItem value="Certificate">Certificates</SelectItem>
              <SelectItem value="Application">Application</SelectItem>
              <SelectItem value="Financial">Financial Proof</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" className="gap-2 text-[10px] font-bold uppercase" onClick={handleUpload}>
            <Upload className="w-3.5 h-3.5" />
            Initialize Upload
          </Button>
        </div>
      </div>

      <div className="grid gap-3">
        {documents.map((doc) => {
          const Icon = getCategoryIcon(doc.category);
          return (
            <div key={doc.id} className="flex items-center justify-between p-4 bg-white border rounded-xl hover:shadow-md transition-all group border-slate-200">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border flex items-center justify-center text-slate-400 group-hover:bg-primary/5 group-hover:text-primary group-hover:border-primary/10 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{doc.name}</p>
                    <Badge variant="outline" className="text-[9px] px-1.5 py-0.5 border-slate-200 text-slate-500 uppercase font-black tracking-widest bg-slate-50">
                      {doc.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      Transmission Date: {format(doc.uploadedAt, 'MMM d, yyyy')}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      Payload: {doc.size}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                  <Download className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-destructive" onClick={() => deleteDocument(doc.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          );
        })}

        {documents.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed rounded-2xl bg-slate-50/50">
            <FileText className="w-10 h-10 mx-auto text-slate-200 mb-3" />
            <p className="text-sm font-bold text-slate-400 uppercase">Vault empty. No student assets detected.</p>
            <Button variant="link" className="mt-2 text-primary font-bold uppercase text-[10px]" onClick={handleUpload}>
              Ingest first document
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
