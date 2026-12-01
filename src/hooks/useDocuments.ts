"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { collection, getDocs, query, Timestamp, where } from "firebase/firestore";
import { dbOps } from "@/lib/db";
import { db } from "@/lib/firebase";
import type { DocumentAsset, Student } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { canDeleteStudent, canReadStudent, canUpdateStudent } from "@/lib/security/student-access";
import { isStoredDocumentAvailable } from "@/lib/student-portal/documents";

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

const unavailableUpload = async (): Promise<never> => {
  throw new Error("Document upload is unavailable until a real file-storage provider is configured.");
};

export function useDocuments(studentId?: string) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const identity = trustedIdentity;

  const { data: documents = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ["documents", identity?.uid, identity?.agencyId, identity?.role, studentId],
    queryFn: async () => {
      if (!identity || !studentId) return [];
      const student = await dbOps.getById<Student>("students", studentId);
      if (!student || !canReadStudent(student, identity)) return [];
      const local = await dbOps.getAllFromIndex<DocumentAsset>("documents", "studentId", studentId);
      const scopedLocal = local.filter((document) => document.studentId === studentId && document.agencyId === identity.agencyId && isStoredDocumentAvailable(document.fileUrl));

      if (typeof navigator === "undefined" || !navigator.onLine) {
        return scopedLocal.sort((left, right) => right.createdAt - left.createdAt);
      }

      try {
        const snapshot = await getDocs(query(
          collection(db, "documents"),
          where("agencyId", "==", identity.agencyId),
          where("studentId", "==", studentId),
        ));
        const remote = snapshot.docs.map((document) => {
          const data = document.data();
          return {
            ...data,
            id: document.id,
            createdAt: toMillis(data.createdAt),
            updatedAt: toMillis(data.updatedAt),
          } as DocumentAsset;
        }).filter((document) => document.agencyId === identity.agencyId && document.studentId === studentId && isStoredDocumentAvailable(document.fileUrl));
        for (const document of remote) await dbOps.save("documents", document, true);
        return Array.from(new Map([...scopedLocal, ...remote].map((document) => [document.id, document])).values())
          .sort((left, right) => right.createdAt - left.createdAt);
      } catch {
        return scopedLocal.sort((left, right) => right.createdAt - left.createdAt);
      }
    },
    enabled: Boolean(identity && studentId),
  });

  const updateDocumentMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Pick<DocumentAsset, "status"> }) => {
      if (!identity || !studentId) throw new Error("Document update is unavailable to this account.");
      if (!updates || Object.keys(updates).some((key) => key !== "status")
        || !(["Uploaded", "Verified", "Rejected"] as const).includes(updates.status)) {
        throw new Error("Only a valid document verification status can be changed.");
      }
      const existing = await dbOps.getById<DocumentAsset>("documents", id);
      const student = await dbOps.getById<Student>("students", studentId);
      if (!existing || existing.studentId !== studentId || existing.agencyId !== identity.agencyId || !student || !canUpdateStudent(student, identity)) {
        throw new Error("Document is unavailable to this account.");
      }
      const updated = { ...existing, ...updates, agencyId: existing.agencyId, studentId: existing.studentId, updatedAt: Date.now() };
      await dbOps.save("documents", updated);
      return updated;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!identity || !studentId) throw new Error("Document deletion is unavailable to this account.");
      const existing = await dbOps.getById<DocumentAsset>("documents", id);
      const student = await dbOps.getById<Student>("students", studentId);
      if (!existing || existing.studentId !== studentId || existing.agencyId !== identity.agencyId || !student || !canDeleteStudent(student, identity)) {
        throw new Error("Document deletion is not permitted for this account.");
      }
      await dbOps.delete("documents", id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });

  return {
    documents,
    loading,
    addDocument: (_docData: Omit<DocumentAsset, "id" | "createdAt" | "updatedAt" | "uploadedBy" | "version" | "status">) => unavailableUpload(),
    updateDocument: (id: string, updates: Pick<DocumentAsset, "status">) => updateDocumentMutation.mutateAsync({ id, updates }),
    deleteDocument: deleteDocumentMutation.mutateAsync,
    refresh,
  };
}
