"use client";

import * as React from "react";
import { type Lead, type Document } from "@/components/layout/columns";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Upload, FileText, Download, Trash2 } from "lucide-react";

function formatBytes(bytes: number, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

interface ProfileDocumentsViewProps {
    lead: Lead;
    onAddDocument: (file: File) => void;
    onDeleteDocument: (documentId: string) => void;
}

export function ProfileDocumentsView({ lead, onAddDocument, onDeleteDocument }: ProfileDocumentsViewProps) {
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onAddDocument(file);
            // Reset file input to allow uploading the same file again
            event.target.value = '';
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-outline-variant flex justify-end">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <Button onClick={handleUploadClick} size="sm" className="rounded-full gap-2">
                    <Upload className="h-4 w-4" />
                    Upload Document
                </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3 scrollbar-hide">
                {lead.documents && lead.documents.length > 0 ? (
                    lead.documents.slice().sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()).map((doc) => (
                        <div key={doc.id} className="flex items-center gap-4 p-3 rounded-xl bg-surface-container-lowest border border-outline-variant group">
                            <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-secondary/10 text-secondary shrink-0"><FileText className="h-5 w-5" /></div>
                            <div className="flex-1 min-w-0">
                                <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-foreground hover:underline truncate block">{doc.name}</a>
                                <p className="text-xs text-muted-foreground">{formatBytes(doc.size)} • {format(doc.uploadedAt, "MMM d, yyyy")}</p>
                            </div>
                            <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" asChild className="h-8 w-8 rounded-full"><a href={doc.url} download={doc.name}><Download className="h-4 w-4" /></a></Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => onDeleteDocument(doc.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-16 text-muted-foreground"><FileText className="mx-auto h-12 w-12 opacity-20 mb-4" /><p className="font-medium">No documents uploaded</p><p className="text-sm mt-1">Upload documents for this lead.</p></div>
                )}
            </div>
        </div>
    );
}