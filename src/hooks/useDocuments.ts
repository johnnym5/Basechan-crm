"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { DocumentAsset, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Document Vault Engine
 * Manages authorized academic and identity assets.
 */
export function useDocuments(studentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: documents = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['documents', studentId],
    queryFn: async () => {
      // Optimized Index-based Fetching
      const data = studentId 
        ? await dbOps.getAllFromIndex<DocumentAsset>('documents', 'studentId', studentId)
        : await dbOps.getAll<DocumentAsset>('documents');
      
      return data.sort((a, b) => b.createdAt - a.createdAt);
    },
  });

  const addDocumentMutation = useMutation({
    mutationFn: async (docData: Omit<DocumentAsset, 'id' | 'createdAt' | 'updatedAt' | 'uploadedBy' | 'version' | 'status' | 'fileUrl'>) => {
      const now = Date.now();
      const newDoc: DocumentAsset = {
        ...docData,
        id: crypto.randomUUID(),
        fileUrl: `https://placeholder-bsihub.com/${crypto.randomUUID()}.pdf`,
        version: '1.0',
        status: 'Uploaded',
        uploadedBy: profile?.name || 'System',
        createdAt: now,
        updatedAt: now,
      };

      await dbOps.save('documents', newDoc);
      
      const activity: Activity = {
        id: crypto.randomUUID(),
        studentId: newDoc.studentId,
        type: 'document_uploaded',
        title: 'Asset Ingested',
        description: `Document "${newDoc.fileName}" was added to the Profile vault. Category: ${newDoc.documentType}`,
        createdBy: profile?.uid || 'System',
        createdAt: now
      };
      await dbOps.save('activities', activity);

      return newDoc;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateDocumentMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<DocumentAsset> }) => {
      const existing = await dbOps.getById<DocumentAsset>('documents', id);
      if (!existing) return;
      const updated = { ...existing, ...updates, updatedAt: Date.now() };
      await dbOps.save('documents', updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('documents', id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  return {
    documents,
    loading,
    addDocument: addDocumentMutation.mutateAsync,
    updateDocument: (id: string, updates: Partial<DocumentAsset>) => updateDocumentMutation.mutateAsync({ id, updates }),
    deleteDocument: deleteDocumentMutation.mutateAsync,
    refresh,
  };
}
