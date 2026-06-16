
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  FileText, 
  Upload, 
  Eye, 
  Download, 
  Trash2,
  FileCheck,
  CreditCard,
  GraduationCap,
  Banknote,
  AlertCircle,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { useDocuments } from "@/hooks/useDocuments";
import { useDocumentRequests } from "@/hooks/useDocumentRequests";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface StudentDocumentsProps {
  studentId: string;
}

export function StudentDocuments({ studentId }: StudentDocumentsProps) {
  const { documents, loading: docsLoading, addDocument, deleteDocument, updateDocument } = useDocuments(studentId);
  const { requests, loading: reqsLoading, addRequest, updateRequest, deleteRequest } = useDocumentRequests(studentId);
  const { isStudent, isAdmin, isCounselor, profile } = useAuth();

  const [isAddingRequest, setIsAddingRequest] = useState(false);
  const [newReqType, setNewReqType] = useState("Passport Copy");
  const [newReqDate, setNewReqDate] = useState("");
  const [loading, setLoading] = useState(false);

  const getCategoryIcon = (category: string) => {
    if (category.includes('Passport') || category.includes('ID')) return CreditCard;
    if (category.includes('Transcript') || category.includes('Certificate')) return GraduationCap;
    if (category.includes('Financial') || category.includes('Bank')) return Banknote;
    return FileText;
  };

  const handleCreateRequest = async () => {
    if (!newReqDate) return;
    setLoading(true);
    try {
      await addRequest({
        studentId,
        documentType: newReqType,
        dueDate: new Date(newReqDate).getTime(),
        requestedBy: profile?.name || 'Authorized Counselor',
        status: 'Pending'
      });
      setIsAddingRequest(false);
      setNewReqDate("");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadForRequest = async (request: any) => {
    setLoading(true);
    try {
      const fileName = `${request.documentType.replace(/\s+/g, '_')}_${Date.now().toString().slice(-4)}.pdf`;
      await addDocument({
        studentId,
        fileName,
        documentType: request.documentType as any,
        fileSize: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
      });
      
      // Update request status to 'Submitted'
      await updateRequest(request.id, { status: 'Submitted' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAsset = async (docId: string, requestId?: string) => {
    await updateDocument(docId, { status: 'Verified' });
    if (requestId) {
      await updateRequest(requestId, { status: 'Received' });
    }
  };

  const handleRejectAsset = async (docId: string, requestId?: string) => {
    await updateDocument(docId, { status: 'Rejected' });
    if (requestId) {
      await updateRequest(requestId, { status: 'Pending' });
    }
  };

  if (docsLoading || reqsLoading) {
    return (
      <div className="py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Synchronizing Vault Assets...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* SECTION 1: DOCUMENT REQUESTS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Agency Requirements</h3>
            <p className="text-[10px] text-muted-foreground font-bold uppercase mt-0.5">Targeted credentials requested by the operations record.</p>
          </div>
          {!isStudent && (isAdmin || isCounselor) && !isAddingRequest && (
            <Button size="sm" onClick={() => setIsAddingRequest(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-9">
              <Plus className="w-3.5 h-3.5" /> Initialize Request
            </Button>
          )}
        </div>

        {isAddingRequest && (
          <Card className="border-dashed border-primary/30 bg-primary/5">
            <CardContent className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Credential Type</Label>
                  <Input placeholder="e.g., IELTS Result" className="h-10 bg-white" value={newReqType} onChange={(e) => setNewReqType(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Submission Deadline</Label>
                  <Input type="date" className="h-10 bg-white" value={newReqDate} onChange={(e) => setNewReqDate(e.target.value)} />
                </div>
                <div className="flex items-end gap-2">
                  <Button size="sm" className="flex-1 h-10 font-black uppercase text-[10px] tracking-widest" onClick={handleCreateRequest} disabled={loading || !newReqDate}>
                    Confirm Request
                  </Button>
                  <Button variant="ghost" size="sm" className="h-10 text-[10px] font-bold uppercase" onClick={() => setIsAddingRequest(false)}>Abort</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-3">
          {requests.filter(r => r.status !== 'Received').map((req) => (
            <div key={req.id} className="flex items-center justify-between p-4 bg-white border rounded-xl shadow-sm group">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border",
                  req.status === 'Submitted' ? "bg-blue-50 border-blue-100 text-blue-600" : "bg-amber-50 border-amber-100 text-amber-600"
                )}>
                  {req.status === 'Submitted' ? <Clock className="w-5 h-5 animate-pulse" /> : <AlertCircle className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black uppercase text-slate-900">{req.documentType}</p>
                    <Badge variant="outline" className={cn(
                      "text-[8px] font-black uppercase border-none",
                      req.status === 'Submitted' ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {req.status}
                    </Badge>
                  </div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    Required by: {format(req.dueDate, 'MMM d, yyyy')} • Requested by: {req.requestedBy}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isStudent && req.status === 'Pending' && (
                  <Button size="sm" className="gap-2 text-[10px] font-black uppercase tracking-widest h-9 bg-primary" onClick={() => handleUploadForRequest(req)}>
                    <Upload className="w-3.5 h-3.5" /> Fulfill Request
                  </Button>
                )}
                {!isStudent && req.status === 'Submitted' && (
                  <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded">Awaiting Personnel Audit</p>
                )}
                {!isStudent && (isAdmin || isCounselor) && (
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteRequest(req.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
          {requests.filter(r => r.status !== 'Received').length === 0 && (
            <div className="py-10 text-center border-2 border-dashed rounded-xl bg-slate-50/30">
              <CheckCircle2 className="w-8 h-8 text-green-500/20 mx-auto mb-2" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No pending requirements</p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: ASSET VAULT */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-t pt-8">
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Secured Asset Vault</h3>
            <p className="text-[10px] text-muted-foreground font-bold uppercase mt-0.5">Clinical metadata registry for all verified Profiles.</p>
          </div>
          {isStudent && (
            <Button variant="outline" size="sm" className="gap-2 font-black uppercase text-[10px] tracking-widest h-9 border-slate-200" onClick={() => {
              const fileName = `Manual_Upload_${Date.now().toString().slice(-4)}.pdf`;
              addDocument({ studentId, fileName, documentType: 'Other' as any });
            }}>
              <Plus className="w-3.5 h-3.5" /> Ad-hoc Upload
            </Button>
          )}
        </div>

        <div className="grid gap-3">
          {documents.map((doc) => {
            const Icon = getCategoryIcon(doc.fileName);
            const relatedReq = requests.find(r => r.documentType === doc.documentType);
            
            return (
              <div key={doc.id} className="flex items-center justify-between p-4 bg-white border rounded-xl hover:shadow-md transition-all group">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-11 h-11 rounded-xl flex items-center justify-center border transition-colors",
                    doc.status === 'Verified' ? "bg-green-50 border-green-100 text-green-600" : 
                    doc.status === 'Rejected' ? "bg-red-50 border-red-100 text-red-600" : "bg-slate-50 border-slate-100 text-slate-400"
                  )}>
                    <Icon className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black text-slate-900 uppercase truncate max-w-[250px]">{doc.fileName}</p>
                      <Badge variant="outline" className={cn(
                        "text-[8px] font-black uppercase border-none",
                        doc.status === 'Verified' ? "bg-green-100 text-green-700" : 
                        doc.status === 'Rejected' ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-500"
                      )}>
                        {doc.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        Ingested: {format(doc.createdAt, 'MMM d')} • {doc.fileSize}
                      </span>
                      {doc.uploadedBy && (
                        <span className="text-[9px] font-black text-primary/60 uppercase tracking-tighter">
                          Authorized by: {doc.uploadedBy}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary">
                    <Download className="w-4 h-4" />
                  </Button>
                  
                  {!isStudent && (isAdmin || isCounselor) && doc.status === 'Uploaded' && (
                    <div className="flex items-center gap-1 border-l ml-2 pl-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:bg-green-50" onClick={() => handleVerifyAsset(doc.id, relatedReq?.id)}>
                        <FileCheck className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={() => handleRejectAsset(doc.id, relatedReq?.id)}>
                        <XCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {!isStudent && (isAdmin || isCounselor) && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteDocument(doc.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}

          {documents.length === 0 && (
            <div className="py-20 text-center border-2 border-dashed rounded-3xl bg-slate-50/50">
              <FileText className="w-12 h-12 mx-auto text-slate-200 mb-3" />
              <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Vault Unpopulated</p>
              <p className="text-[10px] text-slate-300 uppercase font-bold mt-1">No assets have been committed to this registry record.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
