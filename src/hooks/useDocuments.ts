"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { DocumentAsset } from '@/lib/types';

export function useDocuments(studentId?: string) {
  const [documents, setDocuments] = useState<DocumentAsset[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const all = await dbOps.getAll<DocumentAsset>('documents');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(d => d.studentId === studentId);
      }
      setDocuments(filtered.sort((a, b) => b.uploadedAt - a.uploadedAt));
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const addDocument = async (docData: Omit<DocumentAsset, 'id' | 'uploadedAt' | 'updatedAt'>) => {
    const newDoc: DocumentAsset = {
      ...docData,
      id: crypto.randomUUID(),
      uploadedAt: Date.now(),
      updatedAt: Date.now(),
    };

    setDocuments(prev => [newDoc, ...prev]);
    await dbOps.save('documents', newDoc);
    return newDoc;
  };

  const deleteDocument = async (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
    await dbOps.delete('documents', id);
  };

  return {
    documents,
    loading,
    addDocument,
    deleteDocument,
    refresh: fetchDocuments,
  };
}
