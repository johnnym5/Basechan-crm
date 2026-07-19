"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { CloudUpload, FileText, Image as ImageIcon, MoreVertical, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useStudentPortalStore } from "@/store/useStudentPortalStore";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function formatBytesLocal(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function DocumentsTab() {
  const { documents, uploadQueue, queueUpload, deleteDocument } = useStudentPortalStore();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      queueUpload(acceptedFiles);
    }
  }, [queueUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  return (
    <div className="space-y-8">
      {/* Upload Zone */}
      <motion.div
        {...getRootProps()}
        animate={{
          scale: isDragActive ? 1.02 : 1,
          backgroundColor: isDragActive ? "rgba(79, 55, 139, 0.1)" : "rgba(79, 55, 139, 0.05)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={cn(
          "relative flex cursor-pointer flex-col items-center justify-center rounded-[32px] border-2 border-dashed border-[#4F378B]/30 p-12 text-center outline-none transition-colors",
        )}
      >
        <input {...getInputProps()} />
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white ring-1 ring-[#4F378B]/10 shadow-sm text-[#4F378B]">
          <CloudUpload className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-semibold text-slate-950">Drag and drop your documents here</h3>
        <p className="mt-2 mb-6 text-sm text-slate-500">Supported files: PDF, JPG, PNG up to 10MB</p>
        <Button type="button" className="rounded-full bg-[#4F378B] px-8 hover:bg-[#4F378B]/90 shadow-sm pointer-events-none">
          Browse Files
        </Button>
      </motion.div>

      {/* Upload Queue */}
      {uploadQueue.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-950">Uploading</h3>
          <div className="grid gap-3">
            {uploadQueue.map((item) => (
              <div key={item.id} className="rounded-[24px] bg-[#F7F2FA] p-4 ring-1 ring-[#E7E0EC]">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-950 truncate max-w-[70%]">{item.file.name}</span>
                  <span className="text-slate-500">{item.progress}%</span>
                </div>
                <Progress value={item.progress} className="h-2 rounded-full" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Document Grid */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-950">Your Documents</h3>
        {documents.length === 0 ? (
          <div className="rounded-[24px] bg-slate-50 p-8 text-center text-slate-500 ring-1 ring-slate-200">
            No documents uploaded yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => {
              const isPdf = doc.type.includes("pdf");
              return (
                <div key={doc.id} className="group relative flex items-center gap-4 rounded-[24px] bg-white p-4 ring-1 ring-slate-200/70 hover:ring-[#D0C4D8] transition-colors">
                  <div className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
                    isPdf ? "bg-[#F9DEDC] text-[#B3261E]" : "bg-[#D3E4FF] text-[#006874]"
                  )}>
                    {isPdf ? <FileText className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-semibold text-slate-950">{doc.name}</p>
                    <p className="text-sm text-slate-500">{formatBytesLocal(doc.size)}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <DocumentStatusBadge status={doc.status} />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-slate-500 hover:bg-slate-100">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl">
                        <DropdownMenuItem className="rounded-lg cursor-pointer">View / Download</DropdownMenuItem>
                        <DropdownMenuItem className="rounded-lg cursor-pointer">Replace</DropdownMenuItem>
                        <DropdownMenuItem 
                          className="rounded-lg cursor-pointer text-[#B3261E] focus:bg-[#F9DEDC] focus:text-[#B3261E]"
                          onClick={() => deleteDocument(doc.id)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function DocumentStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'verified':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#DDEEDC] px-2.5 py-1 text-xs font-medium text-[#2D6A3E]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Verified
        </span>
      );
    case 'reviewing':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF8E6] px-2.5 py-1 text-xs font-medium text-[#725B00]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Reviewing
        </span>
      );
    case 'rejected':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#F9DEDC] px-2.5 py-1 text-xs font-medium text-[#B3261E]">
          <AlertCircle className="h-3.5 w-3.5" />
          Rejected
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
          Pending
        </span>
      );
  }
}
