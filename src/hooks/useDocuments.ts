
"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { DocumentAsset, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Document Vault Engine
 * Manages authorized academic and identity assets.
 */
export function useDocuments(studentId?: string) {
  const [documents, setDocuments] = useState<DocumentAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const all = await dbOps.getAll<DocumentAsset>('documents');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(d => d.studentId === studentId);
      }
      setDocuments(filtered.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const addDocument = async (docData: Omit<DocumentAsset, 'id' | 'createdAt' | 'updatedAt' | 'uploadedBy' | 'version' | 'status' | 'fileUrl'>) => {
    const now = Date.now();
    const newDoc: DocumentAsset = {
      ...docData,
      id: crypto.randomUUID(),
      fileUrl: `https://placeholder-bsihub.com/${crypto.randomUUID()}.pdf`, // Simulation
      version: '1.0',
      status: 'Uploaded',
      uploadedBy: profile?.name || 'System',
      createdAt: now,
      updatedAt: now,
    };

    await dbOps.save('documents', newDoc);
    
    // Auto-Activity: Document Uploaded (Deterministic)
    const activity: Activity = {
      id: crypto.randomUUID(),
      studentId: newDoc.studentId,
      type: 'document_uploaded',
      title: 'Asset Ingested',
      description: `Document "${newDoc.fileName}" was added to the dossier vault. Category: ${newDoc.documentType}`,
      createdBy: profile?.uid || 'System',
      createdAt: now
    };
    await dbOps.save('activities', activity);

    fetchDocuments();
    return newDoc;
  };

  const updateDocument = async (id: string, updates: Partial<DocumentAsset>) => {
    const existing = await dbOps.getById<DocumentAsset>('documents', id);
    if (!existing) return;
    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    await dbOps.save('documents', updated);
    fetchDocuments();
  };

  const deleteDocument = async (id: string) => {
    await dbOps.delete('documents', id);
    fetchDocuments();
  };

  return {
    documents,
    loading,
    addDocument,
    updateDocument,
    deleteDocument,
    refresh: fetchDocuments,
  };
}
